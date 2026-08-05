import { useState } from 'react'
import { Minus, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayTooltip } from '../../../components/ui/ClayTooltip'
import { peekSettingsStore } from '../../../mocks/settingsMockApi.js'
import { buildAiProductReply } from '../utils/aiReplyPreview'
import { DEFAULT_SIZES } from '../constants'

/**
 * Hover preview of "what Rudood would say" scoped to this one size — reuses
 * the same reply builder as the old always-visible bubble, but simulates a
 * product with only this variant so the line is size-specific
 * (e.g. "باقي M (1)") instead of a whole-product summary. Sits under the
 * trash button since both are occasional/inspect actions, not the primary
 * ± job the row exists for.
 */
function SizeAiPreview({ variant, productName, basePrice, discount, lowStockThreshold }) {
  const { t } = useTranslation()

  const settings = peekSettingsStore()
  const personality = settings?.personality ?? {}
  const reply = buildAiProductReply(
    {
      name: productName,
      basePrice,
      lowStockThreshold,
      discount,
      variants: [variant],
    },
    {
      dialect: personality.dialect ?? 'jordanian',
      mentionLowStock: personality.mentionLowStock !== false,
      mentionDiscounts: personality.mentionDiscounts !== false,
      currencyLabel: t('catalog.currency'),
    },
  )

  return (
    <ClayTooltip
      side="bottom"
      className="w-52 text-start normal-case leading-relaxed"
      content={
        <span className="flex items-start gap-1.5">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-info" strokeWidth={2} />
          {reply.body}
        </span>
      }
    >
      <button
        type="button"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-clay-sm text-clay-subtle transition hover:bg-info/10 hover:text-info"
        aria-label={t('catalog.aiPreview.sizeHint', { size: variant.size })}
      >
        <Sparkles className="h-3.5 w-3.5" />
      </button>
    </ClayTooltip>
  )
}

function StepperButton({ onClick, disabled, label, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-clay-md border-2 border-clay-ink text-clay-ink transition',
        'bg-clay-raised hover:bg-clay-surface active:translate-y-px disabled:cursor-not-allowed disabled:opacity-30',
        focusRing,
      )}
    >
      {children}
    </button>
  )
}

/**
 * The hero control of the whole product screen: big thumb-sized ± per size,
 * qty impossible to misread. Size editing (rare, only matters at setup) is
 * tucked behind a small pencil toggle instead of competing with qty for
 * attention on every row.
 */
export function VariantStockMatrix({
  variants,
  onChange,
  lowStockThreshold,
  productName,
  basePrice,
  discount,
}) {
  const { t } = useTranslation()
  const [editingSize, setEditingSize] = useState(null)

  const updateVariant = (id, field, value) => {
    onChange(variants.map((v) => (v.id === id ? { ...v, [field]: value } : v)))
  }

  const adjust = (id, delta) => {
    const variant = variants.find((v) => v.id === id)
    if (!variant) return
    updateVariant(id, 'stockQty', Math.max(0, (variant.stockQty || 0) + delta))
  }

  const removeVariant = (id) => {
    if (variants.length <= 1) return
    onChange(variants.filter((v) => v.id !== id))
  }

  const addVariant = (size = '') => {
    onChange([
      ...variants,
      {
        id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        size,
        color: null,
        stockQty: 0,
      },
    ])
  }

  const missingDefaults = DEFAULT_SIZES.filter(
    (s) => !variants.some((v) => v.size.toUpperCase() === s),
  )

  return (
    <div className="space-y-3">
      <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {variants.map((variant) => {
          const low = variant.stockQty > 0 && variant.stockQty <= (lowStockThreshold ?? 2)
          const out = variant.stockQty === 0

          return (
            <li
              key={variant.id}
              className={cn(
                'flex items-center gap-2 rounded-clay-md border-2 p-2.5',
                out
                  ? 'border-danger/50 bg-danger-soft/40'
                  : low
                    ? 'border-warning/50 bg-warning-soft/40'
                    : 'border-clay-border bg-white/20',
              )}
            >
              {editingSize === variant.id ? (
                <ClayInput
                  autoFocus
                  value={variant.size}
                  onChange={(e) => updateVariant(variant.id, 'size', e.target.value)}
                  onBlur={() => setEditingSize(null)}
                  className="w-16 text-center"
                  containerClassName="shrink-0"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingSize(variant.id)}
                  className="group flex w-16 shrink-0 flex-col items-center gap-0.5 rounded-clay-sm px-1 py-1 text-clay-ink transition hover:bg-white/40"
                >
                  <span className="text-lg font-bold leading-none">{variant.size || '—'}</span>
                  <span className="flex items-center gap-0.5 text-[0.6rem] text-clay-subtle opacity-0 transition group-hover:opacity-100">
                    <Pencil className="h-2.5 w-2.5" />
                    {t('catalog.variants.editSize')}
                  </span>
                </button>
              )}

              <div className="flex flex-1 items-center justify-center gap-3">
                <StepperButton
                  label={t('catalog.quickStock.decrease', { size: variant.size })}
                  disabled={variant.stockQty <= 0}
                  onClick={() => adjust(variant.id, -1)}
                >
                  <Minus className="h-4 w-4" strokeWidth={2.5} />
                </StepperButton>
                <span
                  className={cn(
                    'font-display min-w-[2.5rem] text-center text-2xl tabular-nums',
                    out ? 'text-danger' : low ? 'text-warning-strong' : 'text-clay-ink',
                  )}
                >
                  {variant.stockQty}
                </span>
                <StepperButton
                  label={t('catalog.quickStock.increase', { size: variant.size })}
                  onClick={() => adjust(variant.id, 1)}
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                </StepperButton>
              </div>

              <div className="flex shrink-0 flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={() => removeVariant(variant.id)}
                  disabled={variants.length <= 1}
                  className="flex h-8 w-8 items-center justify-center rounded-clay-sm text-clay-subtle transition hover:bg-danger/10 hover:text-danger disabled:opacity-30"
                  aria-label={t('catalog.variants.remove')}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <SizeAiPreview
                  variant={variant}
                  productName={productName}
                  basePrice={basePrice}
                  discount={discount}
                  lowStockThreshold={lowStockThreshold}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <ClayButton
          size="sm"
          variant="ghost"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={() => addVariant()}
        >
          {t('catalog.variants.add')}
        </ClayButton>
        {missingDefaults.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {missingDefaults.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => addVariant(size)}
                className="rounded-clay-sm border border-clay-border/70 px-2 py-1 text-xs font-medium text-clay-muted transition hover:bg-white/40 hover:text-clay-ink"
              >
                + {size}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
