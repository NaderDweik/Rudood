import { Edit3, Minus, Package, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import {
  formatPrice,
  getEffectivePrice,
  getStockStatus,
  isDiscountActive,
} from '../utils/stock'

function StatusBadge({ status, label }) {
  return (
    <span
      className={cn(
        'border-2 border-clay-ink px-3 py-1 text-xs font-bold uppercase shadow-clay-icon',
        status === 'in_stock' && 'bg-success text-clay-ink',
        status === 'low_stock' && 'bg-clay-secondary text-clay-ink',
        status === 'out_of_stock' && 'bg-clay-ink text-white',
      )}
    >
      {label}
    </span>
  )
}

function VariantCell({ product, variant, busy, onAdjust, t }) {
  const threshold = product.lowStockThreshold ?? 2
  const low = variant.stockQty > 0 && variant.stockQty <= threshold
  const empty = variant.stockQty === 0

  return (
    <div
      className={cn(
        'flex flex-col gap-2 border-2 border-clay-ink bg-clay-sunken/40 p-3',
        low && 'border-danger bg-danger-soft/40',
        empty && 'opacity-70',
        busy && 'opacity-60',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn('text-sm font-black', low || empty ? 'text-danger' : 'text-clay-ink')}>
          {variant.size}
        </span>
        <span
          className={cn(
            'text-xs font-bold',
            low || empty ? 'text-danger' : 'text-clay-muted',
          )}
        >
          {t('catalog.card.qtyLabel', { count: variant.stockQty })}
        </span>
      </div>
      <div className="flex h-11 overflow-hidden border-2 border-clay-ink bg-white lg:h-8">
        <button
          type="button"
          aria-label={t('catalog.quickStock.decrease', { size: variant.size })}
          disabled={busy || variant.stockQty <= 0}
          onClick={() => onAdjust?.(product.id, variant.id, -1)}
          className={cn(
            'flex flex-1 items-center justify-center transition hover:bg-clay-secondary disabled:cursor-not-allowed disabled:opacity-30',
            focusRing,
          )}
        >
          <Minus className="h-4 w-4" strokeWidth={2.5} />
        </button>
        <div className="flex w-10 items-center justify-center border-x-2 border-clay-ink text-sm font-bold tabular-nums">
          {variant.stockQty}
        </div>
        <button
          type="button"
          aria-label={t('catalog.quickStock.increase', { size: variant.size })}
          disabled={busy}
          onClick={() => onAdjust?.(product.id, variant.id, 1)}
          className={cn(
            'flex flex-1 items-center justify-center transition hover:bg-clay-secondary disabled:cursor-not-allowed disabled:opacity-30',
            focusRing,
          )}
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}

/**
 * Stitch neo-brutal product card — image, status badge, inline size ±.
 */
export function ProductCard({ product, onEdit, onAdjustStock, busyVariantId }) {
  const { t } = useTranslation()
  const stockStatus = getStockStatus(product)
  const onSale = isDiscountActive(product.discount)
  const price = getEffectivePrice(product)
  const variants = product.variants ?? []
  const isOut = stockStatus === 'out_of_stock'
  const isLow = stockStatus === 'low_stock'

  return (
    <article
      className={cn(
        'flex flex-col border-2 border-clay-ink bg-white shadow-clay-raised transition-all',
        'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--color-clay-ink)]',
        isLow && 'opacity-90',
      )}
    >
      <div className="relative h-56 overflow-hidden border-b-2 border-clay-ink sm:h-64">
        <div className="absolute start-4 top-4 z-10">
          <StatusBadge status={stockStatus} label={t(`catalog.stockStatus.${stockStatus}`)} />
        </div>
        {isLow ? <div className="pointer-events-none absolute inset-0 bg-danger/10" /> : null}
        {isOut ? <div className="pointer-events-none absolute inset-0 bg-clay-ink/20 grayscale" /> : null}
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-clay-sunken text-clay-subtle">
            <Package className="h-12 w-12" strokeWidth={1.25} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-black leading-tight text-clay-ink">
              {product.name}
            </h3>
            {onSale ? (
              <p className="mt-1 font-bold text-clay-accent-strong">
                {formatPrice(price, t('catalog.currency'))}
                <span className="ms-2 text-sm font-medium text-clay-subtle line-through">
                  {formatPrice(product.basePrice, t('catalog.currency'))}
                </span>
              </p>
            ) : (
              <p className="mt-1 font-bold text-clay-muted">
                {formatPrice(product.basePrice, t('catalog.currency'))}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onEdit?.(product.id)}
            aria-label={t('catalog.card.edit')}
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center text-clay-ink transition hover:text-clay-accent-strong lg:h-auto lg:w-auto',
              focusRing,
            )}
          >
            <Edit3 className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        <div className="mt-auto">
          {isOut || variants.length === 0 ? (
            <div className="flex items-center justify-center border-2 border-dashed border-clay-ink bg-clay-sunken/50 p-6">
              <span className="font-bold text-clay-muted">{t('catalog.card.noQty')}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
              {variants.map((variant) => (
                <VariantCell
                  key={variant.id}
                  product={product}
                  variant={variant}
                  busy={busyVariantId === variant.id}
                  onAdjust={onAdjustStock}
                  t={t}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
