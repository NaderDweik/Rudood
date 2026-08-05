import { seedConversations } from './data/conversations.js'
import { delay } from './delay.js'

/**
 * In-memory store — simulates the database + Meta webhook ingestion.
 * Mutations here mimic what the real backend will do later.
 */
function cloneStore() {
  return structuredClone(seedConversations)
}

let store = cloneStore()

export function resetInboxMockStore() {
  store = cloneStore()
}

/** Read-only snapshot for cross-feature mocks (e.g. Customers index). */
export function peekInboxStore() {
  return store
}

export async function fetchConversations({ signal } = {}) {
  await delay(380)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  return structuredClone(store)
}

export async function fetchConversation(id, { signal } = {}) {
  await delay(180)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  const conv = store.find((c) => c.id === id)
  if (!conv) return null
  return structuredClone(conv)
}

/** Simulates merchant sending a reply (UI composer). */
export async function sendMerchantMessage(conversationId, body, options = {}) {
  await delay(220)
  const conv = store.find((c) => c.id === conversationId)
  if (!conv) throw new Error('Conversation not found')

  const product = options.product ?? null
  const text = (body ?? '').trim() || product?.caption || product?.name || ''

  const message = {
    id: `msg-${Date.now()}`,
    sender: 'merchant',
    type: product ? 'product' : 'text',
    body: text,
    sentAt: new Date().toISOString(),
    ...(product ? { product } : {}),
  }

  conv.messages.push(message)
  conv.lastMessageAt = message.sentAt
  conv.lastMessagePreview = product ? `🛍️ ${product.name}` : text
  conv.unreadCount = 0
  conv.status = 'ai_handling'

  return structuredClone(conv)
}

/** Simulates a new customer DM arriving from Meta. */
export function injectCustomerMessage(conversationId, body) {
  const conv = store.find((c) => c.id === conversationId)
  if (!conv) return null

  const message = {
    id: `msg-live-${Date.now()}`,
    sender: 'customer',
    type: 'text',
    body,
    sentAt: new Date().toISOString(),
  }

  conv.messages.push(message)
  conv.lastMessageAt = message.sentAt
  conv.lastMessagePreview = body
  conv.unreadCount += 1

  return structuredClone(conv)
}

/** Simulates Rudood AI auto-reply after a short "typing" delay. */
export async function simulateAiReply(conversationId, body, meta = {}) {
  await delay(1200 + Math.random() * 800)
  const conv = store.find((c) => c.id === conversationId)
  if (!conv) return null

  const message = {
    id: `msg-ai-${Date.now()}`,
    sender: 'ai',
    type: 'text',
    body,
    sentAt: new Date().toISOString(),
    meta,
  }

  conv.messages.push(message)
  conv.lastMessageAt = message.sentAt
  conv.lastMessagePreview = body
  conv.status = 'ai_handling'

  return structuredClone(conv)
}

export function markConversationRead(conversationId) {
  const conv = store.find((c) => c.id === conversationId)
  if (!conv) return null
  conv.unreadCount = 0
  return structuredClone(conv)
}

/** Training mode: approve AI draft → sends as AI message. */
export async function approveAiDraft(conversationId, editedBody, options = {}) {
  await delay(280)
  const conv = store.find((c) => c.id === conversationId)
  if (!conv?.pendingAiDraft) return null

  const product = options.product ?? conv.pendingAiDraft.product ?? null
  const body = editedBody?.trim() || conv.pendingAiDraft.body
  const message = {
    id: `msg-ai-${Date.now()}`,
    sender: 'ai',
    type: product ? 'product' : 'text',
    body,
    sentAt: new Date().toISOString(),
    meta: conv.pendingAiDraft.meta,
    ...(product ? { product } : {}),
  }

  conv.messages.push(message)
  conv.lastMessageAt = message.sentAt
  conv.lastMessagePreview = product ? `🛍️ ${product.name}` : body
  conv.pendingAiDraft = null
  conv.status = 'ai_handling'
  conv.unreadCount = 0

  return structuredClone(conv)
}

/** Training mode: reject draft — merchant will reply manually. */
export async function rejectAiDraft(conversationId) {
  await delay(150)
  const conv = store.find((c) => c.id === conversationId)
  if (!conv) return null
  conv.pendingAiDraft = null
  conv.status = 'needs_you'
  return structuredClone(conv)
}

export async function updateCustomerNotes(conversationId, notes) {
  await delay(200)
  const conv = store.find((c) => c.id === conversationId)
  if (!conv) return null
  conv.customer.notes = notes
  return structuredClone(conv)
}

export async function updateConversationTags(conversationId, tags) {
  await delay(150)
  const conv = store.find((c) => c.id === conversationId)
  if (!conv) return null
  conv.tags = tags
  return structuredClone(conv)
}
