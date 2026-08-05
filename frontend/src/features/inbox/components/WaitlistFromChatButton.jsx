import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bell } from 'lucide-react'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { ClayModal } from '../../../components/ui/ClayModal'
import { peekCatalogStore, addToWaitlist } from '../../../mocks/catalogMockApi.js'
import { getStockStatus } from '../../catalog/utils/stock'
import { useToast } from '../../../components/ui/toast-context'

/**
 * Add the current conversation customer to a product waitlist (out-of-stock sizes).
 */
export function WaitlistFromChatButton({ conversation, onAdded }) {
  const { t } = useTranslation()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [productId, setProductId] = useState('')
  const [size, setSize] = useState('')
  const [busy, setBusy] = useState(false)

  const outOfStockProducts = useMemo(() => {
    return peekCatalogStore().filter(
      (p) => p.status === 'active' && getStockStatus(p) !== 'in_stock',
    )
  }, [open])

  const selected = outOfStockProducts.find((p) => p.id === productId)
  const sizeOptions = (selected?.variants ?? [])
    .filter((v) => v.stockQty === 0 || getStockStatus(selected) === 'low_stock')
    .map((v) => ({ value: v.size, label: `${v.size} (${v.stockQty})` }))

  const productOptions = outOfStockProducts.map((p) => ({
    value: p.id,
    label: p.name,
  }))

  const handleConfirm = async () => {
    if (!conversation || !productId) return
    setBusy(true)
    try {
      const updated = await addToWaitlist(productId, {
        customerId: conversation.customer.id,
        customerName: conversation.customer.name,
        phone: conversation.customer.phone,
        conversationId: conversation.id,
        size: size || null,
      })
      if (updated) {
        toast.success(t('inbox.waitlist.added'))
        onAdded?.(updated)
        setOpen(false)
      }
    } finally {
      setBusy(false)
    }
  }

  if (!conversation) return null

  return (
    <>
      <ClayButton
        size="sm"
        variant="ghost"
        leftIcon={<Bell className="h-3.5 w-3.5" />}
        onClick={() => setOpen(true)}
        fullWidth
      >
        {t('inbox.waitlist.action')}
      </ClayButton>

      <ClayModal
        open={open}
        onOpenChange={setOpen}
        title={t('inbox.waitlist.title')}
        description={t('inbox.waitlist.subtitle', { name: conversation.customer.name })}
        size="sm"
        footer={
          <>
            <ClayButton variant="ghost" onClick={() => setOpen(false)} disabled={busy}>
              {t('common.cancel')}
            </ClayButton>
            <ClayButton
              variant="primary"
              loading={busy}
              disabled={!productId}
              onClick={handleConfirm}
            >
              {t('inbox.waitlist.confirm')}
            </ClayButton>
          </>
        }
      >
        <div className="space-y-3">
          {productOptions.length === 0 ? (
            <p className="text-sm text-clay-muted">{t('inbox.waitlist.none')}</p>
          ) : (
            <>
              <ClaySelect
                label={t('inbox.waitlist.product')}
                value={productId}
                options={productOptions}
                placeholder={t('inbox.waitlist.pickProduct')}
                onChange={(e) => {
                  setProductId(e.target.value)
                  setSize('')
                }}
              />
              {sizeOptions.length > 0 && (
                <ClaySelect
                  label={t('catalog.variants.size')}
                  value={size}
                  options={[{ value: '', label: t('inbox.waitlist.anySize') }, ...sizeOptions]}
                  onChange={(e) => setSize(e.target.value)}
                />
              )}
            </>
          )}
        </div>
      </ClayModal>
    </>
  )
}
