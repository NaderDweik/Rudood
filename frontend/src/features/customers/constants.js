export const CUSTOMER_PAGE_SIZE = 5

export const CUSTOMER_FILTERS = {
  ALL: 'all',
  VIP: 'vip',
  NEW_LEAD: 'new_lead',
  HAS_ORDERS: 'has_orders',
  NO_ORDERS: 'no_orders',
}

export const CUSTOMER_SORT = {
  LAST_ACTIVE: 'last_active',
  TOTAL_SPENT: 'total_spent',
  NAME: 'name',
}

export const CUSTOMER_TAGS = ['new_lead', 'waiting_payment', 'complaint', 'vip']

export const ORDER_STATUS_VARIANT = {
  delivered: 'success',
  shipped: 'info',
  pending: 'warning',
  cod_confirmed: 'info',
  cancelled: 'neutral',
  issue: 'danger',
}
