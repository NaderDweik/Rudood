import { seedOrders } from './data/orders.js'
import { delay } from './delay.js'
import { peekSettingsStore } from './settingsMockApi.js'
import { decrementStockForOrderItems } from './catalogMockApi.js'

let store = structuredClone(seedOrders)
let nextOrderNum = 1043

export function resetOrdersMockStore() {
  store = structuredClone(seedOrders)
  nextOrderNum = 1043
}

/** Read-only snapshot for cross-feature mocks (e.g. Customers index). */
export function peekOrdersStore() {
  return store
}

function findOrder(id) {
  return store.find((o) => o.id === id)
}

function pushTimeline(order, step, meta = {}) {
  const entry = { step, at: new Date().toISOString(), ...meta }
  order.timeline = [...(order.timeline ?? []), entry]
}

async function maybeAutoDecrementStock(order) {
  if (order.stockDecremented) return order
  const automation = peekSettingsStore()?.automation
  if (!automation?.autoDecrementOnShip) return order

  const { results } = await decrementStockForOrderItems(order.items)
  const deducted = results.some((r) => r.ok && r.deducted > 0)
  if (deducted) {
    order.stockDecremented = true
    pushTimeline(order, 'stock_decremented', {
      meta: { source: 'auto_ship' },
    })
  }
  return order
}

export async function fetchOrders({ signal } = {}) {
  await delay(350)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  return structuredClone(store)
}

export async function fetchOrder(id, { signal } = {}) {
  await delay(180)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  const order = findOrder(id)
  return order ? structuredClone(order) : null
}

export async function createOrder(payload) {
  await delay(400)
  const id = `ord-${nextOrderNum++}`
  const items = payload.items.filter((i) => i.name?.trim())
  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0)
  const deliveryFee = Number(payload.deliveryFee) || 3
  const total = subtotal + deliveryFee
  const createdAt = new Date().toISOString()

  const order = {
    id,
    customer: {
      id: payload.customer.id ?? `cust-new-${nextOrderNum}`,
      name: payload.customer.name,
      phone: payload.customer.phone,
      city: payload.customer.city,
    },
    conversationId: payload.conversationId ?? null,
    channel: payload.channel ?? 'whatsapp',
    items: items.map((i) => ({
      name: i.name,
      size: i.size || null,
      qty: Number(i.qty) || 1,
      price: Number(i.price) || 0,
    })),
    subtotal,
    deliveryFee,
    total,
    status: 'pending',
    paymentMethod: payload.paymentMethod ?? 'cod',
    deliveryAddress: payload.deliveryAddress,
    codConfirmed: false,
    createdAt,
    notes: payload.notes ?? '',
    stockDecremented: false,
    timeline: [{ step: 'created', at: createdAt }],
  }

  if (order.paymentMethod === 'cod' && payload.autoAskCod !== false) {
    const askedAt = new Date().toISOString()
    order.timeline.push({
      step: 'cod_asked',
      at: askedAt,
      meta: { message: 'تأكيد الطلب؟' },
    })
    order.timeline.push({ step: 'cod_awaiting', at: askedAt })
  }

  store.unshift(order)
  return structuredClone(order)
}

export async function askCodConfirmation(id) {
  await delay(300)
  const order = findOrder(id)
  if (!order || order.paymentMethod !== 'cod') return null
  if (order.timeline?.some((s) => s.step === 'cod_asked')) return structuredClone(order)

  const askedAt = new Date().toISOString()
  pushTimeline(order, 'cod_asked', { meta: { message: 'تأكيد الطلب؟' } })
  pushTimeline(order, 'cod_awaiting')
  return structuredClone(order)
}

export async function confirmCod(id) {
  await delay(300)
  const order = findOrder(id)
  if (!order) return null

  order.codConfirmed = true
  order.status = 'cod_confirmed'
  if (!order.timeline?.some((s) => s.step === 'cod_confirmed')) {
    pushTimeline(order, 'cod_confirmed')
  }
  return structuredClone(order)
}

export async function updateOrderStatus(id, status) {
  await delay(280)
  const order = findOrder(id)
  if (!order) return null

  order.status = status

  const timelineByStatus = {
    cod_confirmed: 'cod_confirmed',
    shipped: 'shipped',
    delivered: 'delivered',
    cancelled: 'cancelled',
    issue: 'issue',
  }

  const step = timelineByStatus[status]
  if (step && !order.timeline?.some((s) => s.step === step)) {
    pushTimeline(order, step)
  }

  if (status === 'cod_confirmed' && order.paymentMethod === 'cod') {
    order.codConfirmed = true
  }

  if (status === 'shipped') {
    await maybeAutoDecrementStock(order)
  }

  return structuredClone(order)
}

export async function adjustOrderStock(id) {
  await delay(320)
  const order = findOrder(id)
  if (!order) return null
  if (order.stockDecremented) return structuredClone(order)

  const { results } = await decrementStockForOrderItems(order.items)
  const deducted = results.some((r) => r.ok && r.deducted > 0)
  if (deducted) {
    order.stockDecremented = true
    pushTimeline(order, 'stock_decremented', {
      meta: { source: 'manual' },
    })
  }
  return structuredClone(order)
}

export async function patchOrder(id, patch) {
  await delay(200)
  const order = findOrder(id)
  if (!order) return null
  Object.assign(order, patch)
  return structuredClone(order)
}
