import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Archive, Bell, ImageIcon, Package, Percent, Settings2, Trash2 } from 'lucide-react'
import { ClayBadge } from '../../../components/ui/ClayBadge'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { ClayTabs } from '../../../components/ui/ClayTabs'
import { EmptyState } from '../../../components/patterns/EmptyState'
import { ConfirmDialog } from '../../../components/patterns/ConfirmDialog'
import { useToast } from '../../../components/ui/toast-context'
import {
  PRODUCT_STATUSES,
  PRODUCT_STATUS_VARIANT,
  STOCK_STATUS_VARIANT,
} from '../constants'
import {
  formatPrice,
  getEffectivePrice,
  getStockStatus,
  getTotalStock,
  isDiscountActive,
} from '../utils/stock'
import { VariantStockMatrix } from './VariantStockMatrix'
import {
  DiscountEditor,
  discountToDraft,
  draftToDiscount,
} from './DiscountEditor'
import { WaitlistPanel } from './WaitlistPanel'

function buildDraft(product) {
  return {
    name: product.name ?? '',
    description: product.description ?? '',
    basePrice: product.basePrice ?? 0,
    status: product.status ?? 'active',
    lowStockThreshold: product.lowStockThreshold ?? 2,
    variants: structuredClone(product.variants ?? []),
    discount: discountToDraft(product.discount),
  }
}

export function ProductDetail({
  product,
  onSave,
  onDelete,
  onArchive,
  onRemoveWaitlist,
  waitlistBusyId,
  saving,
  deleting,
  isCatalogEmpty,
  onCreateProduct,
}) {
  const { t } = useTranslation()
  const toast = useToast()
  const [draft, setDraft] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    if (product) {
      setDraft(buildDraft(product))
      setDirty(false)
    } else {
      setDraft(null)
    }
  }, [product])

  if (!product || !draft) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center overflow-hidden p-6">
        <EmptyState
          icon={<Package className="h-7 w-7" strokeWidth={1.5} />}
          title={isCatalogEmpty ? t('catalog.empty.title') : t('catalog.selectProduct')}
          description={
            isCatalogEmpty ? t('catalog.empty.body') : t('catalog.selectProductBody')
          }
          action={
            isCatalogEmpty && onCreateProduct ? (
              <ClayButton variant="primary" size="sm" onClick={onCreateProduct}>
                {t('catalog.empty.cta')}
              </ClayButton>
            ) : null
          }
        />
      </div>
    )
  }

  const update = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }

  const stockStatus = getStockStatus({
    ...product,
    variants: draft.variants,
    lowStockThreshold: draft.lowStockThreshold,
  })
  const total = getTotalStock({ variants: draft.variants })
  const onSale = isDiscountActive(draftToDiscount(draft.discount))
  const salePrice = getEffectivePrice({
    basePrice: draft.basePrice,
    discount: draftToDiscount(draft.discount),
  })

  const statusOptions = PRODUCT_STATUSES.map((s) => ({
    value: s,
    label: t(`catalog.status.${s}`),
  }))

  const handleSave = async () => {
    if (!draft.name.trim()) {
      toast.error(t('catalog.validation.nameRequired'))
      return
    }
    await onSave(product.id, {
      name: draft.name,
      description: draft.description,
      basePrice: Number(draft.basePrice) || 0,
      status: draft.status,
      lowStockThreshold: Number(draft.lowStockThreshold) || 0,
      variants: draft.variants,
      discount: draftToDiscount(draft.discount),
    })
    setDirty(false)
    toast.success(t('catalog.saved'))
  }

  const handleDelete = async () => {
    const ok = await onDelete(product.id)
    setConfirmDelete(false)
    if (ok) toast.success(t('catalog.deleted'))
  }

  const handleArchive = async () => {
    await onArchive?.(product.id)
    setConfirmArchive(false)
    toast.success(t('catalog.archived'))
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-clay-border px-6 py-5">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-clay-md bg-clay-sunken/60 text-clay-subtle">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <ImageIcon className="h-6 w-6" strokeWidth={1.5} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-clay-ink">{product.name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <ClayBadge variant={STOCK_STATUS_VARIANT[stockStatus]} dot>
                {t(`catalog.stockStatus.${stockStatus}`)}
                {stockStatus !== 'out_of_stock' && (
                  <span className="opacity-70">
                    · {t('catalog.units', { count: total })}
                  </span>
                )}
              </ClayBadge>
              <ClayBadge variant={PRODUCT_STATUS_VARIANT[product.status]}>
                {t(`catalog.status.${product.status}`)}
              </ClayBadge>
              {onSale && (
                <ClayBadge variant="accent">
                  {draft.discount.type === 'percent'
                    ? t('catalog.discount.percentBadge', { value: draft.discount.value })
                    : t('catalog.discount.fixedBadge', { value: draft.discount.value })}
                </ClayBadge>
              )}
              {(product.waitlist?.length ?? 0) > 0 && (
                <ClayBadge variant="info">
                  {t('catalog.waitlist.badge', { count: product.waitlist.length })}
                </ClayBadge>
              )}
            </div>
            <p className="mt-2 text-sm text-clay-muted">
              {onSale ? (
                <>
                  <span className="font-semibold text-clay-accent-strong">
                    {formatPrice(salePrice, t('catalog.currency'))}
                  </span>
                  <span className="ms-2 text-clay-subtle line-through">
                    {formatPrice(draft.basePrice, t('catalog.currency'))}
                  </span>
                </>
              ) : (
                <span className="font-semibold text-clay-ink">
                  {formatPrice(draft.basePrice, t('catalog.currency'))}
                </span>
              )}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {product.status !== 'archived' && (
              <ClayButton
                variant="ghost"
                size="sm"
                leftIcon={<Archive className="h-3.5 w-3.5" />}
                onClick={() => setConfirmArchive(true)}
                disabled={saving || deleting}
              >
                {t('catalog.archive')}
              </ClayButton>
            )}
            <ClayButton
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setConfirmDelete(true)}
            >
              {t('common.delete')}
            </ClayButton>
            <ClayButton
              variant="primary"
              size="sm"
              loading={saving}
              disabled={!dirty}
              onClick={handleSave}
            >
              {t('common.save')}
            </ClayButton>
          </div>
        </div>
        <p className="mt-3 text-[0.7rem] text-clay-subtle">{t('catalog.imagePlaceholder')}</p>
      </header>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
        {/*
         * Variant stock matrix is the hero — it's the #1 job on this page,
         * so it comes first and gets no generic boxed-section treatment.
         * Hover the sparkle under a size's trash button for what Rudood
         * would say about that size specifically (replaces the old
         * always-visible whole-product AI bubble — same info, on demand,
         * scoped to the size you're actually looking at).
         * Everything else (basics editing, discount, waitlist) is secondary
         * and occasional, so it's tabbed instead of stacked — that's what
         * turned this page from a long scroll into a glance + tap.
         */}
        <section>
          <div className="mb-2 flex items-center gap-2 text-clay-ink">
            <Package className="h-4 w-4 shrink-0 text-clay-subtle" strokeWidth={1.75} />
            <h3 className="text-sm font-semibold">{t('catalog.sections.variants')}</h3>
          </div>
          <VariantStockMatrix
            variants={draft.variants}
            lowStockThreshold={draft.lowStockThreshold}
            productName={draft.name || product.name}
            basePrice={draft.basePrice}
            discount={draftToDiscount(draft.discount)}
            onChange={(variants) => update({ variants })}
          />
        </section>

        <ClayTabs
          defaultValue="details"
          items={[
            {
              value: 'details',
              label: t('catalog.sections.basics'),
              icon: <Settings2 className="h-3.5 w-3.5" />,
            },
            {
              value: 'discount',
              label: (
                <span className="flex items-center gap-1.5">
                  {t('catalog.sections.discount')}
                  {onSale && <span className="h-1.5 w-1.5 rounded-full bg-clay-accent" aria-hidden />}
                </span>
              ),
              icon: <Percent className="h-3.5 w-3.5" />,
            },
            {
              value: 'waitlist',
              label: (
                <span className="flex items-center gap-1.5">
                  {t('catalog.sections.waitlist')}
                  {(product.waitlist?.length ?? 0) > 0 && (
                    <ClayBadge variant="info" className="px-1.5 py-0 text-[0.6rem]">
                      {product.waitlist.length}
                    </ClayBadge>
                  )}
                </span>
              ),
              icon: <Bell className="h-3.5 w-3.5" />,
            },
          ]}
        >
          <ClayTabs.Panel value="details" className="pt-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <ClayInput
                label={t('catalog.fields.name')}
                value={draft.name}
                onChange={(e) => update({ name: e.target.value })}
                containerClassName="sm:col-span-2"
              />
              <ClayInput
                label={t('catalog.fields.price')}
                type="number"
                min="0"
                step="0.5"
                value={draft.basePrice}
                onChange={(e) => update({ basePrice: Number(e.target.value) || 0 })}
              />
              <ClaySelect
                label={t('catalog.fields.status')}
                value={draft.status}
                options={statusOptions}
                onChange={(e) => update({ status: e.target.value })}
              />
              <ClayInput
                label={t('catalog.fields.lowStockThreshold')}
                type="number"
                min="0"
                value={draft.lowStockThreshold}
                onChange={(e) =>
                  update({ lowStockThreshold: Math.max(0, Number(e.target.value) || 0) })
                }
                hint={t('catalog.fields.lowStockHint')}
                containerClassName="sm:col-span-2"
              />
              <ClayTextarea
                label={t('catalog.fields.description')}
                value={draft.description}
                onChange={(e) => update({ description: e.target.value })}
                rows={3}
                containerClassName="sm:col-span-2"
              />
            </div>
          </ClayTabs.Panel>

          <ClayTabs.Panel value="discount" className="pt-4">
            <DiscountEditor
              discount={draft.discount}
              basePrice={draft.basePrice}
              onChange={(discount) => update({ discount })}
            />
          </ClayTabs.Panel>

          <ClayTabs.Panel value="waitlist" className="pt-4">
            <WaitlistPanel
              waitlist={product.waitlist ?? []}
              removingId={waitlistBusyId}
              onRemove={(waitlistId) => onRemoveWaitlist?.(product.id, waitlistId)}
            />
          </ClayTabs.Panel>
        </ClayTabs>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t('catalog.deleteConfirmTitle')}
        description={t('catalog.deleteConfirmBody', { name: product.name })}
        confirmLabel={t('common.delete')}
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={confirmArchive}
        onOpenChange={setConfirmArchive}
        title={t('catalog.archiveConfirmTitle')}
        description={t('catalog.archiveConfirmBody', { name: product.name })}
        confirmLabel={t('catalog.archive')}
        variant="primary"
        loading={saving}
        onConfirm={handleArchive}
      />
    </div>
  )
}
