import {
  formatPrice,
  getEffectivePrice,
  getStockStatus,
  getTotalStock,
  isDiscountActive,
} from './stock.js'

const DIALECT_COPY = {
  jordanian: {
    greeting: 'أيوا',
    inStock: 'في منه! السعر {{price}}، المقاسات المتوفرة: {{sizes}}',
    lowStock: 'في منه بس الكمية قليلة — باقي {{detail}}',
    outOfStock: 'للأسف خلص حالياً — بدك نعلمك أول ما يرجع؟ نضيفك عقائمة الانتظار',
    discount: 'وعليها عرض هالفترة — صارت {{sale}} بدل {{base}}',
    sizeQty: '{{size}} ({{qty}})',
    allSizes: 'كل المقاسات',
  },
  gulf: {
    greeting: 'إي والله',
    inStock: 'موجود! السعر {{price}}، المقاسات: {{sizes}}',
    lowStock: 'موجود بس الكمية محدودة — باقي {{detail}}',
    outOfStock: 'خلص حالياً للأسف — تبي نخبرك أول ما يرجع؟ نضيفك لقائمة الانتظار',
    discount: 'وعليه عرض الحين — صار {{sale}} بدل {{base}}',
    sizeQty: '{{size}} ({{qty}})',
    allSizes: 'كل المقاسات',
  },
  egyptian: {
    greeting: 'أيوه',
    inStock: 'فيه! السعر {{price}}، المقاسات المتوفرة: {{sizes}}',
    lowStock: 'فيه بس الكمية قليلة — فاضل {{detail}}',
    outOfStock: 'خلص حالياً للأسف — عايزة نعلّمك أول ما يرجع؟ نضيفك على قائمة الانتظار',
    discount: 'وعليه خصم الفترة دي — بقى {{sale}} بدل {{base}}',
    sizeQty: '{{size}} ({{qty}})',
    allSizes: 'كل المقاسات',
  },
  msa: {
    greeting: 'نعم',
    inStock: 'متوفر. السعر {{price}}، المقاسات: {{sizes}}',
    lowStock: 'متوفر بكمية محدودة — متبقٍ {{detail}}',
    outOfStock: 'غير متوفر حالياً. هل ترغبين بإشعار عند التوفر؟ يمكننا إضافتك لقائمة الانتظار',
    discount: 'وعليه تخفيض حالياً — أصبح {{sale}} بدلاً من {{base}}',
    sizeQty: '{{size}} ({{qty}})',
    allSizes: 'جميع المقاسات',
  },
}

function interpolate(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? '')
}

function lowStockDetail(product, copy) {
  const threshold = product.lowStockThreshold ?? 2
  const parts = (product.variants ?? [])
    .filter((v) => v.stockQty > 0 && v.stockQty <= threshold)
    .map((v) => interpolate(copy.sizeQty, { size: v.size, qty: v.stockQty }))

  if (parts.length > 0) return parts.join('، ')

  const total = getTotalStock(product)
  return interpolate(copy.sizeQty, { size: copy.allSizes, qty: total })
}

function availableSizes(product, copy) {
  const available = (product.variants ?? []).filter((v) => v.stockQty > 0)
  if (available.length === 0) return '—'
  if (available.every((v) => v.stockQty > (product.lowStockThreshold ?? 2))) {
    return available.map((v) => v.size).join('، ')
  }
  return available
    .map((v) => interpolate(copy.sizeQty, { size: v.size, qty: v.stockQty }))
    .join('، ')
}

/**
 * Mock “what Rudood would say” for a catalog product, respecting dialect + language rules.
 */
export function buildAiProductReply(product, options = {}) {
  const {
    dialect = 'jordanian',
    mentionLowStock = true,
    mentionDiscounts = true,
    currencyLabel = 'د.أ',
  } = options

  const copy = DIALECT_COPY[dialect] || DIALECT_COPY.jordanian
  const stockStatus = getStockStatus(product)
  const basePrice = Number(product.basePrice) || 0
  const salePrice = getEffectivePrice(product)
  const onSale = mentionDiscounts && isDiscountActive(product.discount)
  const priceLabel = formatPrice(onSale ? salePrice : basePrice, currencyLabel)

  let body
  if (stockStatus === 'out_of_stock') {
    body = `${copy.greeting}، ${copy.outOfStock}`
  } else if (stockStatus === 'low_stock' && mentionLowStock) {
    body = `${copy.greeting}، ${interpolate(copy.lowStock, {
      detail: lowStockDetail(product, copy),
    })}`
    body += `. السعر ${priceLabel}`
  } else {
    body = `${copy.greeting}، ${interpolate(copy.inStock, {
      price: priceLabel,
      sizes: availableSizes(product, copy),
    })}`
  }

  if (onSale && stockStatus !== 'out_of_stock') {
    body += ` — ${interpolate(copy.discount, {
      sale: formatPrice(salePrice, currencyLabel),
      base: formatPrice(basePrice, currencyLabel),
    })}`
  }

  return {
    body,
    stockStatus,
    onSale,
    price: onSale ? salePrice : basePrice,
    basePrice,
  }
}

/** Compact product card payload for inbox messages. */
export function buildProductCardPayload(product, options = {}) {
  const reply = buildAiProductReply(product, options)
  return {
    id: product.id,
    name: product.name,
    basePrice: product.basePrice,
    price: reply.price,
    onSale: reply.onSale,
    stockStatus: reply.stockStatus,
    sizes: (product.variants ?? [])
      .filter((v) => v.stockQty > 0)
      .map((v) => v.size)
      .join(', '),
    caption: reply.body,
  }
}
