const COD_STEPS = ['created', 'cod_asked', 'cod_awaiting', 'cod_confirmed', 'shipped', 'delivered']

const NON_COD_STEPS = ['created', 'shipped', 'delivered']

export function getTimelineSteps(order) {
  const steps = order.timeline ?? []
  const isCod = order.paymentMethod === 'cod'

  if (order.status === 'cancelled') {
    return steps.filter((s) => s.step !== 'delivered')
  }

  return steps
}

export function getCodFlowState(order) {
  if (order.paymentMethod !== 'cod') return null

  const steps = order.timeline ?? []
  const has = (step) => steps.some((s) => s.step === step)

  if (order.codConfirmed || order.status === 'cod_confirmed' || has('cod_confirmed')) {
    return 'confirmed'
  }
  if (has('cod_awaiting')) return 'awaiting'
  if (has('cod_asked')) return 'asked'
  return 'pending'
}

export function expectedTimelineKeys(order) {
  if (order.status === 'cancelled') {
    if (order.paymentMethod === 'cod') return [...COD_STEPS.slice(0, 4), 'cancelled']
    return ['created', 'cancelled']
  }
  if (order.paymentMethod !== 'cod') return NON_COD_STEPS
  return COD_STEPS
}
