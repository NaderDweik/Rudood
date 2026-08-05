import { seedProducts } from './data/products.js'
import { delay } from './delay.js'

let store = structuredClone(seedProducts)
let nextProdNum = 7
let nextVarNum = 100

export function resetCatalogMockStore() {
  store = structuredClone(seedProducts)
  nextProdNum = 7
  nextVarNum = 100
  nextWaitlistNum = 10
}

/** Read-only snapshot for cross-feature mocks. */
export function peekCatalogStore() {
  return store
}

function findProduct(id) {
  return store.find((p) => p.id === id)
}

function normalizeVariants(variants) {
  return (variants ?? [])
    .filter((v) => v.size?.toString().trim())
    .map((v) => ({
      id: v.id || `var-${nextVarNum++}`,
      size: String(v.size).trim(),
      color: v.color?.trim() || null,
      stockQty: Math.max(0, Number(v.stockQty) || 0),
    }))
}

function normalizeDiscount(discount) {
  if (!discount || discount.enabled === false) return null
  const type = discount.type === 'fixed' ? 'fixed' : 'percent'
  const value = Number(discount.value)
  if (!value || value <= 0) return null
  return {
    type,
    value,
    endsAt: discount.endsAt || null,
  }
}

export async function fetchProducts({ signal } = {}) {
  await delay(320)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  return structuredClone(store)
}

export async function fetchProduct(id, { signal } = {}) {
  await delay(160)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  const product = findProduct(id)
  return product ? structuredClone(product) : null
}

export async function createProduct(payload) {
  await delay(380)
  const now = new Date().toISOString()
  const product = {
    id: `prod-${nextProdNum++}`,
    name: payload.name?.trim() || 'منتج جديد',
    description: payload.description?.trim() || '',
    imageUrl: payload.imageUrl ?? null,
    category: payload.category || 'other',
    basePrice: Math.max(0, Number(payload.basePrice) || 0),
    status: payload.status || 'active',
    lowStockThreshold: Math.max(0, Number(payload.lowStockThreshold) || 2),
    variants: normalizeVariants(payload.variants),
    discount: normalizeDiscount(payload.discount),
    waitlist: [],
    createdAt: now,
    updatedAt: now,
  }

  if (product.variants.length === 0) {
    product.variants = [
      { id: `var-${nextVarNum++}`, size: 'ONE', color: null, stockQty: 0 },
    ]
  }

  store.unshift(product)
  return structuredClone(product)
}

export async function updateProduct(id, patch) {
  await delay(300)
  const product = findProduct(id)
  if (!product) return null

  if (patch.name !== undefined) product.name = patch.name.trim()
  if (patch.description !== undefined) product.description = patch.description.trim()
  if (patch.imageUrl !== undefined) product.imageUrl = patch.imageUrl
  if (patch.category !== undefined) product.category = patch.category
  if (patch.basePrice !== undefined) product.basePrice = Math.max(0, Number(patch.basePrice) || 0)
  if (patch.status !== undefined) product.status = patch.status
  if (patch.lowStockThreshold !== undefined) {
    product.lowStockThreshold = Math.max(0, Number(patch.lowStockThreshold) || 0)
  }
  if (patch.variants !== undefined) {
    product.variants = normalizeVariants(patch.variants)
    if (product.variants.length === 0) {
      product.variants = [
        { id: `var-${nextVarNum++}`, size: 'ONE', color: null, stockQty: 0 },
      ]
    }
  }
  if (patch.discount !== undefined) {
    product.discount = normalizeDiscount(patch.discount)
  }

  product.updatedAt = new Date().toISOString()
  return structuredClone(product)
}

export async function deleteProduct(id) {
  await delay(250)
  const idx = store.findIndex((p) => p.id === id)
  if (idx === -1) return false
  store.splice(idx, 1)
  return true
}

export async function adjustVariantStock(productId, variantId, delta) {
  await delay(180)
  const product = findProduct(productId)
  if (!product) return null
  const variant = product.variants.find((v) => v.id === variantId)
  if (!variant) return null

  variant.stockQty = Math.max(0, variant.stockQty + Number(delta))
  product.updatedAt = new Date().toISOString()
  return structuredClone(product)
}

function normalizeKey(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

/**
 * Match order line items to catalog variants by product name + size.
 * Returns [{ item, product, variant, matched }] for UI preview.
 */
export function matchOrderItemsToCatalog(items) {
  return (items ?? []).map((item) => {
    const product = store.find(
      (p) => p.status !== 'archived' && normalizeKey(p.name) === normalizeKey(item.name),
    )
    if (!product) {
      return { item, product: null, variant: null, matched: false }
    }
    const sizeKey = normalizeKey(item.size)
    const variant =
      product.variants.find((v) => normalizeKey(v.size) === sizeKey) ||
      (product.variants.length === 1 ? product.variants[0] : null)
    return {
      item,
      product: structuredClone(product),
      variant: variant ? structuredClone(variant) : null,
      matched: Boolean(variant),
    }
  })
}

/**
 * Decrement stock for matched order line items.
 * Returns { updatedProducts, results } — results include skipped/unmatched lines.
 */
export async function decrementStockForOrderItems(items) {
  await delay(220)
  const results = []
  const touched = new Map()

  for (const item of items ?? []) {
    const product = store.find(
      (p) => p.status !== 'archived' && normalizeKey(p.name) === normalizeKey(item.name),
    )
    if (!product) {
      results.push({ item, ok: false, reason: 'unmatched' })
      continue
    }
    const sizeKey = normalizeKey(item.size)
    const variant =
      product.variants.find((v) => normalizeKey(v.size) === sizeKey) ||
      (product.variants.length === 1 ? product.variants[0] : null)
    if (!variant) {
      results.push({ item, ok: false, reason: 'no_size', productId: product.id })
      continue
    }
    const qty = Math.max(1, Number(item.qty) || 1)
    const before = variant.stockQty
    variant.stockQty = Math.max(0, variant.stockQty - qty)
    product.updatedAt = new Date().toISOString()
    touched.set(product.id, product)
    results.push({
      item,
      ok: true,
      productId: product.id,
      variantId: variant.id,
      before,
      after: variant.stockQty,
      deducted: before - variant.stockQty,
    })
  }

  return {
    updatedProducts: [...touched.values()].map((p) => structuredClone(p)),
    results,
  }
}

let nextWaitlistNum = 10

export async function addToWaitlist(productId, entry) {
  await delay(200)
  const product = findProduct(productId)
  if (!product) return null

  if (!product.waitlist) product.waitlist = []

  const duplicate = product.waitlist.find(
    (w) =>
      w.customerId === entry.customerId &&
      normalizeKey(w.size) === normalizeKey(entry.size || ''),
  )
  if (duplicate) return structuredClone(product)

  product.waitlist.push({
    id: `wl-${nextWaitlistNum++}`,
    customerId: entry.customerId,
    customerName: entry.customerName,
    phone: entry.phone ?? '',
    conversationId: entry.conversationId ?? null,
    size: entry.size || null,
    createdAt: new Date().toISOString(),
    notified: false,
  })
  product.updatedAt = new Date().toISOString()
  return structuredClone(product)
}

export async function removeFromWaitlist(productId, waitlistId) {
  await delay(160)
  const product = findProduct(productId)
  if (!product) return null
  product.waitlist = (product.waitlist ?? []).filter((w) => w.id !== waitlistId)
  product.updatedAt = new Date().toISOString()
  return structuredClone(product)
}

/**
 * Apply the same discount to many products.
 * scope: { all?: true, category?: string, productIds?: string[] }
 */
export async function applyBulkDiscount(scope, discount) {
  await delay(350)
  const normalized = normalizeDiscount(discount)
  const updated = []

  for (const product of store) {
    if (product.status === 'archived') continue
    if (scope?.productIds?.length && !scope.productIds.includes(product.id)) continue
    if (scope?.category && product.category !== scope.category) continue
    if (!scope?.all && !scope?.category && !scope?.productIds?.length) continue

    product.discount = normalized
    product.updatedAt = new Date().toISOString()
    updated.push(structuredClone(product))
  }

  return updated
}

export async function importProducts(rows) {
  await delay(400)
  const created = []
  const now = new Date().toISOString()

  for (const row of rows ?? []) {
    const product = {
      id: `prod-${nextProdNum++}`,
      name: row.name?.trim() || 'منتج جديد',
      description: row.description?.trim() || '',
      imageUrl: row.imageUrl ?? null,
      category: row.category || 'other',
      basePrice: Math.max(0, Number(row.basePrice) || 0),
      status: row.status || 'active',
      lowStockThreshold: Math.max(0, Number(row.lowStockThreshold) || 2),
      variants: normalizeVariants(row.variants),
      discount: normalizeDiscount(row.discount),
      waitlist: [],
      createdAt: now,
      updatedAt: now,
    }
    if (product.variants.length === 0) {
      product.variants = [
        { id: `var-${nextVarNum++}`, size: 'ONE', color: null, stockQty: 0 },
      ]
    }
    store.unshift(product)
    created.push(structuredClone(product))
  }

  return created
}

/** Stub for future Meta / WhatsApp catalog sync. */
export async function syncMetaCatalog() {
  await delay(600)
  return {
    ok: false,
    status: 'coming_soon',
    message: 'meta_sync_later',
  }
}
