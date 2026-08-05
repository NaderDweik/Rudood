export const ORDER_FILTERS = {
  ALL: 'all',
  PENDING: 'pending',
  COD_CONFIRMED: 'cod_confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED_ISSUE: 'cancelled_issue',
}

export const PAYMENT_FILTERS = {
  ALL: 'all',
  COD: 'cod',
  CLIQ: 'cliq',
  TRANSFER: 'transfer',
}

export const PAYMENT_METHODS = ['cod', 'cliq', 'transfer']

export const ORDER_STATUS_VARIANT = {
  pending: 'warning',
  cod_confirmed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'neutral',
  issue: 'danger',
}

export const PAYMENT_VARIANT = {
  cod: 'accent',
  cliq: 'info',
  transfer: 'neutral',
}

export const TIMELINE_STEP_KEYS = {
  created: 'created',
  cod_asked: 'codAsked',
  cod_awaiting: 'codAwaiting',
  cod_confirmed: 'codConfirmed',
  shipped: 'shipped',
  delivered: 'delivered',
  cancelled: 'cancelled',
  issue: 'issue',
  stock_decremented: 'stockDecremented',
}

export const COD_CONFIRM_MESSAGE = 'تأكيد الطلب؟'
