export const PRODUCT_CATEGORIES = [
  'pants',
  'tops',
  'sets',
  'abayas',
  'accessories',
  'other',
]

export const CATALOG_FILTERS = {
  ALL: 'all',
  LOW_STOCK: 'low_stock',
  OUT_OF_STOCK: 'out_of_stock',
  ARCHIVED: 'archived',
  ON_DISCOUNT: 'on_discount',
  HAS_WAITLIST: 'has_waitlist',
  ACTIVE: 'active',
  DRAFT: 'draft',
}

export const PRODUCT_STATUSES = ['active', 'draft', 'archived']

export const DISCOUNT_TYPES = ['percent', 'fixed']

export const DEFAULT_SIZES = ['S', 'M', 'L', 'XL']

export const PRODUCT_STATUS_VARIANT = {
  active: 'success',
  draft: 'neutral',
  archived: 'neutral',
}

export const STOCK_STATUS_VARIANT = {
  in_stock: 'success',
  low_stock: 'warning',
  out_of_stock: 'danger',
}
