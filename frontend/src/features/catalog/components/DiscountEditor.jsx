import { useTranslation } from 'react-i18next'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { DISCOUNT_TYPES } from '../constants'
import { formatPrice, getEffectivePrice } from '../utils/stock'

/**
 * Local discount draft shape:
 * { enabled, type, value, endsAt }
 */
export function DiscountEditor({ discount, basePrice, onChange }) {
  const { t } = useTranslation()

  const enabled = Boolean(discount?.enabled)
  const type = discount?.type || 'percent'
  const value = discount?.value ?? ''
  const endsAt = discount?.endsAt
    ? discount.endsAt.slice(0, 10)
    : ''

  const previewProduct = {
    basePrice,
    discount: enabled && Number(value) > 0
      ? { type, value: Number(value), endsAt: discount.endsAt }
      : null,
  }
  const salePrice = getEffectivePrice(previewProduct)

  const typeOptions = DISCOUNT_TYPES.map((d) => ({
    value: d,
    label: t(`catalog.discount.types.${d}`),
  }))

  return (
    <div className="space-y-3">
      <ClayToggle
        checked={enabled}
        onCheckedChange={(v) =>
          onChange({
            enabled: v,
            type,
            value: value === '' ? '' : Number(value),
            endsAt: discount?.endsAt ?? null,
          })
        }
        label={t('catalog.discount.enable')}
      />

      {enabled && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ClaySelect
              label={t('catalog.discount.type')}
              value={type}
              options={typeOptions}
              onChange={(e) =>
                onChange({
                  enabled: true,
                  type: e.target.value,
                  value: value === '' ? '' : Number(value),
                  endsAt: discount?.endsAt ?? null,
                })
              }
            />
            <ClayInput
              label={
                type === 'percent'
                  ? t('catalog.discount.percentValue')
                  : t('catalog.discount.fixedValue')
              }
              type="number"
              min="0"
              step={type === 'percent' ? '1' : '0.5'}
              value={value}
              onChange={(e) =>
                onChange({
                  enabled: true,
                  type,
                  value: e.target.value === '' ? '' : Number(e.target.value),
                  endsAt: discount?.endsAt ?? null,
                })
              }
            />
          </div>

          <ClayInput
            label={t('catalog.discount.endsAt')}
            type="date"
            value={endsAt}
            onChange={(e) =>
              onChange({
                enabled: true,
                type,
                value: value === '' ? '' : Number(value),
                endsAt: e.target.value
                  ? `${e.target.value}T23:59:59.000Z`
                  : null,
              })
            }
            hint={t('catalog.discount.endsAtHint')}
          />

          {Number(value) > 0 && (
            <p className="text-sm text-clay-muted">
              {t('catalog.discount.preview', {
                price: formatPrice(salePrice, t('catalog.currency')),
              })}
            </p>
          )}
        </>
      )}
    </div>
  )
}

export function discountToDraft(discount) {
  if (!discount) {
    return { enabled: false, type: 'percent', value: '', endsAt: null }
  }
  return {
    enabled: true,
    type: discount.type || 'percent',
    value: discount.value,
    endsAt: discount.endsAt ?? null,
  }
}

export function draftToDiscount(draft) {
  if (!draft?.enabled) return null
  return {
    type: draft.type || 'percent',
    value: Number(draft.value) || 0,
    endsAt: draft.endsAt || null,
  }
}
