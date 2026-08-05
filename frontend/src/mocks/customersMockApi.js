import { delay } from './delay.js'
import { peekInboxStore } from './inboxMockApi.js'
import { peekOrdersStore } from './ordersMockApi.js'
import {
  updateCustomerNotes as inboxUpdateNotes,
  updateConversationTags as inboxUpdateTags,
} from './inboxMockApi.js'

function orderLabel(order) {
  return order.items.map((i) => i.name + (i.size ? ` — ${i.size}` : '')).join(' · ')
}

function upsertOrderSummary(list, entry) {
  if (list.some((o) => o.id === entry.id)) return list
  return [...list, entry].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

/**
 * Merges inbox conversations + orders into a unified customer index.
 * Single source of truth stays in inbox/orders stores.
 */
export function buildCustomersIndex(conversations, orders) {
  const map = new Map()

  for (const conv of conversations) {
    const c = conv.customer
    const existing = map.get(c.id) ?? {
      id: c.id,
      name: c.name,
      phone: c.phone,
      city: c.city,
      tags: [],
      notes: c.notes ?? '',
      preferences: c.preferences ?? '',
      firstContactAt: c.firstContactAt ?? conv.lastMessageAt,
      lastActiveAt: conv.lastMessageAt,
      channels: new Set(),
      conversationIds: [],
      orders: [],
      messageCount: 0,
    }

    existing.channels.add(conv.channel)
    existing.conversationIds.push(conv.id)
    existing.messageCount += conv.messages?.length ?? 0
    existing.notes = c.notes ?? existing.notes
    existing.preferences = c.preferences ?? existing.preferences
    existing.tags = [...new Set([...existing.tags, ...(conv.tags ?? [])])]

    if (new Date(conv.lastMessageAt) > new Date(existing.lastActiveAt)) {
      existing.lastActiveAt = conv.lastMessageAt
    }
    if (c.firstContactAt && new Date(c.firstContactAt) < new Date(existing.firstContactAt)) {
      existing.firstContactAt = c.firstContactAt
    }

    for (const o of c.orders ?? []) {
      existing.orders = upsertOrderSummary(existing.orders, o)
    }

    map.set(c.id, existing)
  }

  for (const order of orders) {
    const c = order.customer
    let existing = map.get(c.id)

    if (!existing) {
      existing = {
        id: c.id,
        name: c.name,
        phone: c.phone,
        city: c.city,
        tags: [],
        notes: '',
        preferences: '',
        firstContactAt: order.createdAt,
        lastActiveAt: order.createdAt,
        channels: new Set(),
        conversationIds: [],
        orders: [],
        messageCount: 0,
      }
      map.set(c.id, existing)
    }

    existing.channels.add(order.channel)
    if (order.conversationId && !existing.conversationIds.includes(order.conversationId)) {
      existing.conversationIds.push(order.conversationId)
    }

    existing.orders = upsertOrderSummary(existing.orders, {
      id: order.id,
      label: orderLabel(order),
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
    })

    if (new Date(order.createdAt) > new Date(existing.lastActiveAt)) {
      existing.lastActiveAt = order.createdAt
    }
    if (new Date(order.createdAt) < new Date(existing.firstContactAt)) {
      existing.firstContactAt = order.createdAt
    }
  }

  return Array.from(map.values()).map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    city: c.city,
    tags: c.tags,
    notes: c.notes,
    preferences: c.preferences,
    firstContactAt: c.firstContactAt,
    lastActiveAt: c.lastActiveAt,
    channels: Array.from(c.channels),
    conversationIds: c.conversationIds,
    primaryConversationId: c.conversationIds[0] ?? null,
    orders: c.orders,
    stats: {
      orderCount: c.orders.length,
      totalSpent: c.orders.reduce((sum, o) => sum + o.total, 0),
      messageCount: c.messageCount,
    },
  }))
}

export async function fetchCustomers({ signal } = {}) {
  await delay(320)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  const customers = buildCustomersIndex(peekInboxStore(), peekOrdersStore())
  return structuredClone(customers)
}

export async function fetchCustomer(id, { signal } = {}) {
  await delay(180)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  const customers = buildCustomersIndex(peekInboxStore(), peekOrdersStore())
  const customer = customers.find((c) => c.id === id)
  return customer ? structuredClone(customer) : null
}

export async function saveCustomerNotes(customerId, notes) {
  await delay(200)
  const customers = buildCustomersIndex(peekInboxStore(), peekOrdersStore())
  const customer = customers.find((c) => c.id === customerId)
  if (!customer?.primaryConversationId) return null
  return inboxUpdateNotes(customer.primaryConversationId, notes)
}

export async function saveCustomerTags(customerId, tags) {
  await delay(150)
  const customers = buildCustomersIndex(peekInboxStore(), peekOrdersStore())
  const customer = customers.find((c) => c.id === customerId)
  if (!customer?.primaryConversationId) return null
  return inboxUpdateTags(customer.primaryConversationId, tags)
}
