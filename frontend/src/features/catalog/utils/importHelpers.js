import { DEFAULT_SIZES } from '../constants.js'

/**
 * Heuristic parse of Instagram / WhatsApp captions into product fields.
 * Intentionally forgiving — merchants paste messy Arabic captions.
 */
export function parseProductCaption(raw) {
  const text = String(raw ?? '').trim()
  if (!text) {
    return { name: '', basePrice: '', sizes: [], description: '', confidence: 'empty' }
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  const name = lines[0]
    ?.replace(/[🔥✨💕❤️⭐️#]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim() || ''

  const priceMatch =
    text.match(/(?:سعر|السعر|price|jod|د\.?\s*أ|دينار[ات]?)\s*[:：]?\s*(\d+(?:\.\d+)?)/i) ||
    text.match(/(\d+(?:\.\d+)?)\s*(?:jod|د\.?\s*أ|دينار)/i) ||
    text.match(/\b(\d{1,4}(?:\.\d+)?)\b/)

  const basePrice = priceMatch ? priceMatch[1] : ''

  const sizeHits = new Set()
  const sizeBlock =
    text.match(/(?:مقاس|المقاسات|sizes?)\s*[:：]?\s*([^\n]+)/i)?.[1] || text

  for (const size of [...DEFAULT_SIZES, 'XS', 'XXL', 'ONE']) {
    const re = new RegExp(`(?:^|[^a-zA-Z0-9])${size}(?:$|[^a-zA-Z0-9])`, 'i')
    if (re.test(sizeBlock)) sizeHits.add(size.toUpperCase() === 'XS' ? 'XS' : size)
  }

  // Also catch comma/space lists like "S, M, L"
  const listMatch = sizeBlock.match(/\b((?:XS|S|M|L|XL|XXL)(?:\s*[,/|،]\s*(?:XS|S|M|L|XL|XXL))+)\b/i)
  if (listMatch) {
    listMatch[1].split(/[,/|،]/).forEach((s) => {
      const t = s.trim().toUpperCase()
      if (t) sizeHits.add(t === 'XS' ? 'XS' : t)
    })
  }

  const sizes = sizeHits.size > 0 ? [...sizeHits] : [...DEFAULT_SIZES.slice(0, 3)]

  const description = lines.slice(1).join('\n').slice(0, 280)

  let confidence = 'low'
  if (name && basePrice && sizeHits.size > 0) confidence = 'high'
  else if (name && (basePrice || sizeHits.size > 0)) confidence = 'medium'

  return {
    name,
    basePrice,
    sizes,
    description,
    confidence,
  }
}

/** Parse simple CSV: name,price,sizes,stock,category */
export function parseCatalogCsv(raw) {
  const text = String(raw ?? '').trim()
  if (!text) return { rows: [], errors: ['empty'] }

  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length === 0) return { rows: [], errors: ['empty'] }

  const splitLine = (line) => {
    const cells = []
    let cur = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        inQuotes = !inQuotes
        continue
      }
      if ((ch === ',' || ch === ';') && !inQuotes) {
        cells.push(cur.trim())
        cur = ''
        continue
      }
      cur += ch
    }
    cells.push(cur.trim())
    return cells
  }

  let start = 0
  let headers = splitLine(lines[0]).map((h) => h.toLowerCase())
  const hasHeader = headers.some((h) =>
    ['name', 'product', 'اسم', 'price', 'سعر', 'sizes', 'مقاسات'].includes(h),
  )
  if (hasHeader) start = 1
  else headers = ['name', 'price', 'sizes', 'stock', 'category']

  const col = (...aliases) => {
    const idx = headers.findIndex((h) => aliases.includes(h))
    return idx >= 0 ? idx : -1
  }

  const nameIdx = col('name', 'product', 'اسم', 'المنتج')
  const priceIdx = col('price', 'سعر', 'السعر')
  const sizesIdx = col('sizes', 'size', 'مقاسات', 'المقاسات')
  const stockIdx = col('stock', 'qty', 'quantity', 'مخزون', 'كمية')
  const categoryIdx = col('category', 'فئة', 'تصنيف')

  const rows = []
  const errors = []

  for (let i = start; i < lines.length; i++) {
    const cells = splitLine(lines[i])
    const name = (nameIdx >= 0 ? cells[nameIdx] : cells[0])?.trim()
    if (!name) {
      errors.push(`row_${i + 1}_no_name`)
      continue
    }
    const priceRaw = priceIdx >= 0 ? cells[priceIdx] : cells[1]
    const sizesRaw = sizesIdx >= 0 ? cells[sizesIdx] : cells[2]
    const stockRaw = stockIdx >= 0 ? cells[stockIdx] : cells[3]
    const category = (categoryIdx >= 0 ? cells[categoryIdx] : cells[4]) || 'other'

    const sizes = String(sizesRaw || 'S,M,L')
      .split(/[,|/،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)

    const stock = Math.max(0, Number(stockRaw) || 0)

    rows.push({
      name,
      basePrice: Math.max(0, Number(priceRaw) || 0),
      category: category.trim() || 'other',
      variants: (sizes.length ? sizes : ['ONE']).map((size) => ({
        size,
        stockQty: stock,
      })),
      status: 'active',
    })
  }

  return { rows, errors }
}
