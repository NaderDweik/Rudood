/** Effective sale price after discount (null endsAt = always on). */
export function getEffectivePrice(product, at = new Date()) {
  const base = Number(product.basePrice) || 0
  if (!isDiscountActive(product.discount, at)) return base

  const { type, value } = product.discount
  if (type === 'percent') {
    return Math.max(0, Math.round((base * (100 - value)) * 100) / 100)
  }
  return Math.max(0, Math.round((base - value) * 100) / 100)
}

export function isDiscountActive(discount, at = new Date()) {
  if (!discount || !discount.value) return false
  if (!discount.endsAt) return true
  return new Date(discount.endsAt) >= at
}

export function getTotalStock(product) {
  return (product.variants ?? []).reduce((sum, v) => sum + (Number(v.stockQty) || 0), 0)
}

export function getStockStatus(product) {
  const variants = product.variants ?? []
  const threshold = product.lowStockThreshold ?? 2
  const total = getTotalStock(product)

  if (total === 0) return 'out_of_stock'

  const hasLowVariant = variants.some(
    (v) => v.stockQty > 0 && v.stockQty <= threshold,
  )
  if (hasLowVariant || total <= threshold) return 'low_stock'

  return 'in_stock'
}

export function formatPrice(amount, currencyLabel = 'JOD') {
  const n = Number(amount)
  if (Number.isNaN(n)) return `— ${currencyLabel}`
  const formatted = Number.isInteger(n) ? String(n) : n.toFixed(2)
  return `${formatted} ${currencyLabel}`
}
