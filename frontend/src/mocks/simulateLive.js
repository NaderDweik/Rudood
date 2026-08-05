import { injectCustomerMessage, simulateAiReply } from './inboxMockApi.js'

const LIVE_MESSAGES = [
  { convId: 'conv-4', body: 'وكم سعره بالزبط؟' },
  { convId: 'conv-1', body: 'واذا بدي لون تاني في؟' },
  { convId: 'conv-2', body: 'ممكن أغير العنوان؟' },
]

const AI_REPLIES = {
  'وكم سعره بالزبط؟': {
    body: 'السعر 35 دينار حبيبي، وفي ألوان أسود وبيج 🖤',
    meta: { source: 'product_catalog' },
  },
  'واذا بدي لون تاني في؟': {
    body: 'أيوه سارة! في أسود وبيج كمان، نفس السعر 42 دينار ✨',
    meta: { source: 'product_catalog' },
  },
  'ممكن أغير العنوان؟': {
    body: 'طبعاً أحمد! ابعتلي العنوان الجديد وبنحدّث الطلب.',
    meta: { source: 'order_update' },
  },
}

/**
 * Periodically pushes customer DMs + AI replies — mimics Meta webhooks + Rudood pipeline.
 * Returns a cleanup function. Only run when VITE_USE_MOCKS=true.
 */
export function startInboxLiveSimulator({ onUpdate, intervalMs = 28_000 }) {
  let tick = 0

  const interval = setInterval(async () => {
    const sample = LIVE_MESSAGES[tick % LIVE_MESSAGES.length]
    tick += 1

    const updated = injectCustomerMessage(sample.convId, sample.body)
    if (updated) onUpdate(updated)

    const reply = AI_REPLIES[sample.body]
    if (reply) {
      const withAi = await simulateAiReply(sample.convId, reply.body, reply.meta)
      if (withAi) onUpdate(withAi)
    }
  }, intervalMs)

  return () => clearInterval(interval)
}
