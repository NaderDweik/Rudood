import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Percent } from 'lucide-react'
import { ClayModal } from '../../../components/ui/ClayModal'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { DISCOUNT_TYPES, PRODUCT_CATEGORIES } from '../constants'

export function BulkDiscountModal({ open, onOpenChange, onSubmit, submitting, products }) {
  const { t } = useTranslation()
  const [scope, setScope] = useState('all')
  const [category, setCategory] = useState('pants')
  const [enabled, setEnabled] = useState(true)
  const [type, setType] = useState('percent')
  const [value, setValue] = useState(10)
  const [endsAt, setEndsAt] = useState('')

  useEffect(() => {
    if (open) {
      setScope('all')
      setCategory('pants')
      setEnabled(true)
      setType('percent')
      setValue(10)
      setEndsAt('')
    }
  }, [open])

  const affectedCount = useMemo(() => {
    const list = products ?? []
    if (scope === 'all') return list.filter((p) => p.status !== 'archived').length
    return list.filter((p) => p.status !== 'archived' && p.category === category).length
  }, [products, scope, category])

  const categoryOptions = PRODUCT_CATEGORIES.map((c) => ({
    value: c,
    label: t(`catalog.categories.${c}`),
  }))

  const typeOptions = DISCOUNT_TYPES.map((d) => ({
    value: d,
    label: t(`catalog.discount.types.${d}`),
  }))

  const handleSubmit = () => {
    onSubmit?.({
      scope:
        scope === 'all'
          ? { all: true }
          : { category },
      discount: enabled
        ? {
            enabled: true,
            type,
            value: Number(value) || 0,
            endsAt: endsAt ? `${endsAt}T23:59:59.000Z` : null,
          }
        : null,
    })
  }

  return (
    <ClayModal
      open={open}
      onOpenChange={onOpenChange}
      title={t('catalog.bulkDiscount.title')}
      description={t('catalog.bulkDiscount.subtitle')}
      size="md"
      footer={
        <>
          <ClayButton variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
            {t('common.cancel')}
          </ClayButton>
          <ClayButton
            variant="primary"
            loading={submitting}
            disabled={affectedCount === 0 || (enabled && !Number(value))}
            leftIcon={<Percent className="h-3.5 w-3.5" />}
            onClick={handleSubmit}
          >
            {t('catalog.bulkDiscount.apply', { count: affectedCount })}
          </ClayButton>
        </>
      }
    >
      <div className="space-y-4">
        <ClaySelect
          label={t('catalog.bulkDiscount.scope')}
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          options={[
            { value: 'all', label: t('catalog.bulkDiscount.scopeAll') },
            { value: 'category', label: t('catalog.bulkDiscount.scopeCategory') },
          ]}
        />

        {scope === 'category' && (
          <ClaySelect
            label={t('catalog.fields.category')}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={categoryOptions}
          />
        )}

        <ClayToggle
          checked={enabled}
          onCheckedChange={setEnabled}
          label={t('catalog.discount.enable')}
        />

        {enabled && (
          <div className="grid gap-3 sm:grid-cols-2">
            <ClaySelect
              label={t('catalog.discount.type')}
              value={type}
              options={typeOptions}
              onChange={(e) => setType(e.target.value)}
            />
            <ClayInput
              label={
                type === 'percent'
                  ? t('catalog.discount.percentValue')
                  : t('catalog.discount.fixedValue')
              }
              type="number"
              min="0"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <ClayInput
              label={t('catalog.discount.endsAt')}
              type="date"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              containerClassName="sm:col-span-2"
            />
          </div>
        )}

        <p className="text-xs text-clay-muted">
          {t('catalog.bulkDiscount.preview', { count: affectedCount })}
        </p>
      </div>
    </ClayModal>
  )
}
