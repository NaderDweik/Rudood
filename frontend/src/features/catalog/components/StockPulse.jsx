import { AlertTriangle, PackageX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getStockStatus, getTotalStock } from '../utils/stock'

/**
 * One-line actionable strip — tap a product chip to jump straight to it.
 * Deliberately has no "view low/out" buttons: CatalogFilters' primary chips
 * (just below) already do that job — a second set of buttons here was
 * pure duplicate chrome.
 */
export function StockPulse({ products, onSelectProduct }) {
  const { t } = useTranslation()

  const pulseItems = (products ?? [])
    .filter((p) => p.status === 'active')
    .map((p) => ({ product: p, status: getStockStatus(p) }))
    .filter(({ status }) => status === 'low_stock' || status === 'out_of_stock')
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'out_of_stock' ? -1 : 1
      return getTotalStock(a.product) - getTotalStock(b.product)
    })

  if (pulseItems.length === 0) return null

  const outCount = pulseItems.filter((i) => i.status === 'out_of_stock').length
  const lowCount = pulseItems.length - outCount

  return (
    <div className="shrink-0 flex items-center gap-2.5 overflow-x-auto border-b border-warning/25 bg-warning/5 px-4 py-2">
      <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-clay-ink">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-warning-strong" strokeWidth={2} />
        {t('catalog.pulse.summary', { low: lowCount, out: outCount })}
      </span>
      <div className="h-4 w-px shrink-0 bg-warning/30" aria-hidden />
      {pulseItems.slice(0, 8).map(({ product, status }) => (
        <button
          key={product.id}
          type="button"
          onClick={() => onSelectProduct?.(product.id)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-clay-sm border border-clay-border/70 bg-white/50 px-2 py-1 text-start transition hover:bg-white/80"
        >
          {status === 'out_of_stock' ? (
            <PackageX className="h-3.5 w-3.5 shrink-0 text-danger" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-warning-strong" />
          )}
          <span className="max-w-32 truncate text-xs font-semibold text-clay-ink">
            {product.name}
          </span>
        </button>
      ))}
    </div>
  )
}
