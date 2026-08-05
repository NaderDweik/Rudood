import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImagePlus, Plus, Sparkles, Trash2 } from 'lucide-react'
import { ClayModal } from '../../../components/ui/ClayModal'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { DEFAULT_SIZES, PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '../constants'
import { parseProductCaption } from '../utils/importHelpers'

const EMPTY_VARIANT = { size: '', stockQty: 0 }

function buildDefaults() {
  return {
    name: '',
    basePrice: '',
    status: 'active',
    category: 'other',
    description: '',
    imageUrl: null,
    lowStockThreshold: 2,
    variants: DEFAULT_SIZES.slice(0, 3).map((size) => ({
      size,
      stockQty: 0,
    })),
  }
}

export function ProductFormModal({ open, onOpenChange, onSubmit, submitting }) {
  const { t } = useTranslation()
  const fileRef = useRef(null)
  const [form, setForm] = useState(buildDefaults)
  const [caption, setCaption] = useState('')
  const [parseNote, setParseNote] = useState(null)

  useEffect(() => {
    if (open) {
      setForm(buildDefaults())
      setCaption('')
      setParseNote(null)
    }
  }, [open])

  const updateVariant = (idx, field, value) => {
    setForm((prev) => {
      const variants = [...prev.variants]
      variants[idx] = { ...variants[idx], [field]: value }
      return { ...prev, variants }
    })
  }

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { ...EMPTY_VARIANT }],
    }))
  }

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants:
        prev.variants.length > 1
          ? prev.variants.filter((_, i) => i !== idx)
          : prev.variants,
    }))
  }

  const applyCaption = () => {
    const parsed = parseProductCaption(caption)
    if (parsed.confidence === 'empty') {
      setParseNote(t('catalog.form.captionEmpty'))
      return
    }
    setForm((prev) => ({
      ...prev,
      name: parsed.name || prev.name,
      basePrice: parsed.basePrice || prev.basePrice,
      description: parsed.description || prev.description,
      variants: parsed.sizes.map((size) => ({ size, stockQty: 0 })),
    }))
    setParseNote(t(`catalog.form.captionConfidence.${parsed.confidence}`))
  }

  const handlePhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setForm((prev) => ({ ...prev, imageUrl: url }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit?.({
      name: form.name.trim(),
      basePrice: Number(form.basePrice) || 0,
      status: form.status,
      category: form.category,
      description: form.description.trim(),
      imageUrl: form.imageUrl,
      lowStockThreshold: Number(form.lowStockThreshold) || 2,
      variants: form.variants
        .filter((v) => v.size.trim())
        .map((v) => ({
          size: v.size.trim(),
          stockQty: Math.max(0, Number(v.stockQty) || 0),
        })),
      discount: null,
    })
  }

  const statusOptions = PRODUCT_STATUSES.filter((s) => s !== 'archived').map((s) => ({
    value: s,
    label: t(`catalog.status.${s}`),
  }))

  const categoryOptions = PRODUCT_CATEGORIES.map((c) => ({
    value: c,
    label: t(`catalog.categories.${c}`),
  }))

  return (
    <ClayModal
      open={open}
      onOpenChange={onOpenChange}
      title={t('catalog.form.title')}
      description={t('catalog.form.subtitle')}
      size="lg"
      footer={
        <>
          <ClayButton variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
            {t('common.cancel')}
          </ClayButton>
          <ClayButton
            variant="primary"
            type="submit"
            form="catalog-product-form"
            loading={submitting}
          >
            {t('catalog.form.submit')}
          </ClayButton>
        </>
      }
    >
      <form id="catalog-product-form" onSubmit={handleSubmit} className="space-y-5">
        <section className="space-y-2 rounded-clay-md border border-info/20 bg-info-soft/40 p-3">
          <div className="flex items-center gap-2 text-info">
            <Sparkles className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">
              {t('catalog.form.captionTitle')}
            </p>
          </div>
          <ClayTextarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={3}
            placeholder={t('catalog.form.captionPlaceholder')}
          />
          <div className="flex flex-wrap items-center gap-2">
            <ClayButton type="button" size="sm" variant="secondary" onClick={applyCaption}>
              {t('catalog.form.captionApply')}
            </ClayButton>
            {parseNote && <p className="text-xs text-clay-muted">{parseNote}</p>}
          </div>
        </section>

        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-16 w-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-clay-md border border-dashed border-clay-border bg-clay-sunken/40 text-clay-subtle transition hover:border-clay-accent hover:text-clay-accent"
          >
            {form.imageUrl ? (
              <img src={form.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <>
                <ImagePlus className="h-5 w-5" />
                <span className="mt-0.5 text-[0.6rem]">{t('catalog.form.photo')}</span>
              </>
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhoto}
          />
          <p className="pt-1 text-xs leading-relaxed text-clay-muted">{t('catalog.form.photoHint')}</p>
        </div>

        <ClayInput
          label={t('catalog.fields.name')}
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          required
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <ClayInput
            label={t('catalog.fields.price')}
            type="number"
            min="0"
            step="0.5"
            value={form.basePrice}
            onChange={(e) => setForm((p) => ({ ...p, basePrice: e.target.value }))}
            required
          />
          <ClaySelect
            label={t('catalog.fields.status')}
            value={form.status}
            options={statusOptions}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
          />
          <ClaySelect
            label={t('catalog.fields.category')}
            value={form.category}
            options={categoryOptions}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            containerClassName="sm:col-span-2"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-clay-ink">{t('catalog.sections.variants')}</p>
            <ClayButton
              size="sm"
              variant="ghost"
              type="button"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={addVariant}
            >
              {t('catalog.variants.add')}
            </ClayButton>
          </div>
          <ul className="space-y-2">
            {form.variants.map((variant, idx) => (
              <li key={idx} className="grid grid-cols-[1fr_5.5rem_auto] items-end gap-2">
                <ClayInput
                  label={idx === 0 ? t('catalog.variants.size') : undefined}
                  value={variant.size}
                  onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                  placeholder="M"
                />
                <ClayInput
                  label={idx === 0 ? t('catalog.variants.qty') : undefined}
                  type="number"
                  min="0"
                  value={variant.stockQty}
                  onChange={(e) =>
                    updateVariant(idx, 'stockQty', Math.max(0, Number(e.target.value) || 0))
                  }
                />
                <button
                  type="button"
                  onClick={() => removeVariant(idx)}
                  disabled={form.variants.length <= 1}
                  className="mb-1 flex h-10 w-10 items-center justify-center rounded-clay-md text-clay-subtle hover:text-danger disabled:opacity-30"
                  aria-label={t('catalog.variants.remove')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </form>
    </ClayModal>
  )
}
