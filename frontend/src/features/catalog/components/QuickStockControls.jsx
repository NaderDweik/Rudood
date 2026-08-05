import { Minus, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'

function StepperButton({ onClick, disabled, label, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.(e)
      }}
      className={cn(
        'flex h-11 w-11 items-center justify-center rounded-clay-sm text-clay-muted transition lg:h-6 lg:w-6',
        'hover:bg-white/70 hover:text-clay-ink disabled:cursor-not-allowed disabled:opacity-30',
        focusRing,
      )}
    >
      {children}
    </button>
  )
}

/** Compact per-size ± controls for catalog list rows. */
export function QuickStockControls({ product, onAdjust, busyVariantId }) {
  const { t } = useTranslation()
  const variants = product.variants ?? []

  if (variants.length === 0) return null

  return (
    <div
      className="mt-2 flex flex-wrap gap-1.5"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      role="group"
      aria-label={t('catalog.quickStock.label')}
    >
      {variants.map((variant) => {
        const busy = busyVariantId === variant.id
        return (
          <div
            key={variant.id}
            className={cn(
              'inline-flex items-center gap-0.5 rounded-clay-sm border border-clay-border/60 bg-white/25 px-1 py-0.5',
              busy && 'opacity-60',
            )}
          >
            <span className="min-w-[1.25rem] px-1 text-[0.65rem] font-semibold text-clay-muted">
              {variant.size}
            </span>
            <StepperButton
              label={t('catalog.quickStock.decrease', { size: variant.size })}
              disabled={busy || variant.stockQty <= 0}
              onClick={() => onAdjust?.(product.id, variant.id, -1)}
            >
              <Minus className="h-3 w-3" strokeWidth={2.5} />
            </StepperButton>
            <span
              className={cn(
                'min-w-[1.1rem] text-center text-xs font-bold tabular-nums',
                variant.stockQty === 0
                  ? 'text-danger'
                  : variant.stockQty <= (product.lowStockThreshold ?? 2)
                    ? 'text-warning-strong'
                    : 'text-clay-ink',
              )}
            >
              {variant.stockQty}
            </span>
            <StepperButton
              label={t('catalog.quickStock.increase', { size: variant.size })}
              disabled={busy}
              onClick={() => onAdjust?.(product.id, variant.id, 1)}
            >
              <Plus className="h-3 w-3" strokeWidth={2.5} />
            </StepperButton>
          </div>
        )
      })}
    </div>
  )
}
