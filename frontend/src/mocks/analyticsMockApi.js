import { subDays, startOfDay, isAfter, isBefore, eachDayOfInterval, format, getDay } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'
import { delay } from './delay.js'
import { peekInboxStore } from './inboxMockApi.js'
import { peekOrdersStore } from './ordersMockApi.js'
import { peekCatalogStore } from './catalogMockApi.js'
import { getStockStatus, getTotalStock } from '../features/catalog/utils/stock.js'

export const ANALYTICS_PERIODS = {
  TODAY: 'today',
  WEEK: '7d',
  MONTH: '30d',
}

function periodBounds(period, end = new Date()) {
  if (period === ANALYTICS_PERIODS.TODAY) {
    const start = startOfDay(end)
    const prevEnd = start
    const prevStart = subDays(start, 1)
    return { start, end, prevStart, prevEnd }
  }
  const days = period === ANALYTICS_PERIODS.WEEK ? 7 : 30
  const start = subDays(end, days)
  const prevEnd = start
  const prevStart = subDays(start, days)
  return { start, end, prevStart, prevEnd }
}

function inRange(dateIso, start, end) {
  const d = new Date(dateIso)
  return isAfter(d, start) && !isAfter(d, end)
}

function percentDelta(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

function periodOrders(orders, start, end) {
  return orders.filter(
    (o) => o.status !== 'cancelled' && inRange(o.createdAt, start, end),
  )
}

function sumTotals(orders) {
  return orders.reduce((s, o) => s + o.total, 0)
}

function computeResponseTimes(conversations, start, end) {
  const samples = []
  for (const conv of conversations) {
    const msgs = conv.messages ?? []
    for (let i = 0; i < msgs.length - 1; i++) {
      if (msgs[i].sender !== 'customer') continue
      const next = msgs[i + 1]
      if (next.sender !== 'ai') continue
      if (!inRange(msgs[i].sentAt, start, end)) continue
      const deltaMs = new Date(next.sentAt) - new Date(msgs[i].sentAt)
      if (deltaMs > 0 && deltaMs < 30 * 60_000) samples.push(deltaMs / 60_000)
    }
  }
  if (samples.length === 0) return { avgMinutes: 1.4, sampleCount: 0 }
  const avg = samples.reduce((s, v) => s + v, 0) / samples.length
  return { avgMinutes: Math.round(avg * 10) / 10, sampleCount: samples.length }
}

function computeTopProducts(orders, start, end) {
  const map = new Map()
  for (const order of orders) {
    if (!inRange(order.createdAt, start, end)) continue
    if (order.status === 'cancelled') continue
    for (const item of order.items) {
      const key = item.name
      const existing = map.get(key) ?? { name: key, count: 0, revenue: 0 }
      existing.count += item.qty
      existing.revenue += item.price * item.qty
      map.set(key, existing)
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count)
}

function normalizeName(name) {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

function computeDemandVsStock(orders, conversations, catalog, start, end) {
  const demand = new Map()
  const bump = (name, amount = 1) => {
    const key = normalizeName(name)
    if (!key) return
    const existing = demand.get(key) ?? { name, demand: 0 }
    if (existing.demand === 0) existing.name = name
    existing.demand += amount
    demand.set(key, existing)
  }

  for (const order of orders) {
    if (!inRange(order.createdAt, start, end) || order.status === 'cancelled') continue
    for (const item of order.items) bump(item.name, item.qty || 1)
  }

  const catalogNames = catalog.map((p) => ({ key: normalizeName(p.name), name: p.name }))
  for (const conv of conversations) {
    for (const msg of conv.messages ?? []) {
      if (msg.sender !== 'customer' || !inRange(msg.sentAt, start, end)) continue
      const body = normalizeName(msg.body)
      for (const { key, name } of catalogNames) {
        if (key && body.includes(key)) bump(name, 1)
      }
    }
  }

  const catalogByName = new Map(catalog.map((p) => [normalizeName(p.name), p]))
  return [...demand.values()]
    .sort((a, b) => b.demand - a.demand)
    .slice(0, 8)
    .map((row) => {
      const product = catalogByName.get(normalizeName(row.name))
      if (!product) {
        return {
          name: row.name,
          demand: row.demand,
          stock: 0,
          stockStatus: 'out_of_stock',
          inCatalog: false,
          needsRestock: true,
        }
      }
      const stockStatus = getStockStatus(product)
      return {
        name: product.name,
        demand: row.demand,
        stock: getTotalStock(product),
        stockStatus,
        inCatalog: true,
        needsRestock: stockStatus === 'low_stock' || stockStatus === 'out_of_stock',
      }
    })
}

function computeSalesTrend(orders, start, end) {
  const days = eachDayOfInterval({
    start: isBefore(start, end) ? start : subDays(end, 6),
    end,
  }).slice(-7)

  return days.map((day) => {
    const dayStart = startOfDay(day)
    const dayEnd = new Date(dayStart)
    dayEnd.setHours(23, 59, 59, 999)
    const total = orders
      .filter((o) => o.status !== 'cancelled' && inRange(o.createdAt, dayStart, dayEnd))
      .reduce((s, o) => s + o.total, 0)
    return {
      date: dayStart.toISOString(),
      weekday: getDay(day),
      value: total,
    }
  })
}

function computeSalesByCategory(orders, catalog, start, end) {
  const catalogByName = new Map(catalog.map((p) => [normalizeName(p.name), p]))
  const map = new Map()

  for (const order of orders) {
    if (!inRange(order.createdAt, start, end) || order.status === 'cancelled') continue
    for (const item of order.items) {
      const product = catalogByName.get(normalizeName(item.name))
      const category = product?.category ?? 'other'
      const revenue = item.price * item.qty
      map.set(category, (map.get(category) ?? 0) + revenue)
    }
  }

  const rows = [...map.entries()]
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
  const total = rows.reduce((s, r) => s + r.revenue, 0) || 1
  return rows.map((r) => ({
    ...r,
    percent: Math.round((r.revenue / total) * 100),
  }))
}

function computeBestSellers(topProducts, catalog) {
  const catalogByName = new Map(catalog.map((p) => [normalizeName(p.name), p]))
  return topProducts.slice(0, 5).map((p) => {
    const product = catalogByName.get(normalizeName(p.name))
    return {
      name: p.name,
      revenue: p.revenue,
      qty: p.count,
      stockStatus: product ? getStockStatus(product) : 'out_of_stock',
      inCatalog: Boolean(product),
    }
  })
}

function periodSnapshot(orders, conversations, start, end) {
  const list = periodOrders(orders, start, end)
  const totalSales = sumTotals(list)
  const orderCount = list.length
  const aov = orderCount ? Math.round((totalSales / orderCount) * 10) / 10 : 0

  const activeConvs = conversations.filter((c) =>
    (c.messages ?? []).some((m) => inRange(m.sentAt, start, end)),
  ).length
  const conversion =
    activeConvs > 0 ? Math.round((orderCount / activeConvs) * 1000) / 10 : orderCount > 0 ? 100 : 0

  return { totalSales, orderCount, aov, conversion, list }
}

export function buildAnalytics(period) {
  const conversations = peekInboxStore()
  const orders = peekOrdersStore()
  const catalog = peekCatalogStore()
  const { start, end, prevStart, prevEnd } = periodBounds(period)

  const current = periodSnapshot(orders, conversations, start, end)
  const previous = periodSnapshot(orders, conversations, prevStart, prevEnd)

  const influencedOrders = current.list.filter((o) => o.conversationId)
  const response = computeResponseTimes(conversations, start, end)
  const aiMessages = conversations.reduce((sum, c) => {
    return (
      sum +
      (c.messages ?? []).filter((m) => m.sender === 'ai' && inRange(m.sentAt, start, end)).length
    )
  }, 0)

  const topProducts = computeTopProducts(orders, start, end)

  return {
    period,
    kpis: {
      totalSales: current.totalSales,
      totalSalesDelta: percentDelta(current.totalSales, previous.totalSales),
      orders: current.orderCount,
      ordersDelta: percentDelta(current.orderCount, previous.orderCount),
      conversion: current.conversion,
      conversionDelta: percentDelta(current.conversion, previous.conversion),
      aov: current.aov,
      aovDelta: percentDelta(current.aov, previous.aov),
      savedSalesJod: influencedOrders.reduce((s, o) => s + o.total, 0),
      ordersInfluenced: influencedOrders.length,
      avgResponseMinutes: response.avgMinutes,
      aiReplies: aiMessages,
    },
    salesTrend: computeSalesTrend(orders, start, end),
    salesByCategory: computeSalesByCategory(orders, catalog, start, end),
    bestSellers: computeBestSellers(topProducts, catalog),
    savedOrders: influencedOrders.map((o) => ({
      id: o.id,
      customerName: o.customer.name,
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
    })),
    topProducts: topProducts.slice(0, 6),
    demandVsStock: computeDemandVsStock(orders, conversations, catalog, start, end),
  }
}

export async function fetchAnalytics(period, { signal } = {}) {
  await delay(300)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  return structuredClone(buildAnalytics(period))
}

export function analyticsToCsv(data) {
  const lines = [
    'metric,value',
    `total_sales_jod,${data.kpis.totalSales}`,
    `orders,${data.kpis.orders}`,
    `conversion_pct,${data.kpis.conversion}`,
    `aov_jod,${data.kpis.aov}`,
    `saved_sales_jod,${data.kpis.savedSalesJod}`,
    `orders_influenced,${data.kpis.ordersInfluenced}`,
    `avg_response_minutes,${data.kpis.avgResponseMinutes}`,
    `ai_replies,${data.kpis.aiReplies}`,
    '',
    'best_seller,qty,revenue_jod,stock_status',
    ...(data.bestSellers ?? []).map(
      (p) => `${p.name},${p.qty},${p.revenue},${p.stockStatus}`,
    ),
    '',
    'category,revenue_jod,percent',
    ...(data.salesByCategory ?? []).map((c) => `${c.category},${c.revenue},${c.percent}`),
    '',
    'demand_product,demand,stock,stock_status,in_catalog',
    ...(data.demandVsStock ?? []).map(
      (r) => `${r.name},${r.demand},${r.stock},${r.stockStatus},${r.inCatalog}`,
    ),
  ]
  return lines.join('\n')
}

/** @deprecated kept for date label helpers in UI */
export function formatTrendDay(iso, lang = 'ar') {
  const locale = lang === 'ar' ? ar : enUS
  return format(new Date(iso), 'EEE', { locale })
}
