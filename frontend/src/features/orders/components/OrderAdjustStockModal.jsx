import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, PackageMinus, XCircle } from 'lucide-react'
import { ClayModal } from '../../../components/ui/ClayModal'
import { ClayButton } from '../../../components/ui/ClayButton'
import { matchOrderItemsToCatalog } from '../../../mocks/catalogMockApi.js'

export function OrderAdjustStockModal({
  open,
  onOpenChange,
  order,
  onConfirm,
  submitting,
}) {
  const { t } = useTranslation()
  const [preview, setPreview] = useState([])

  useEffect(() => {
    if (open && order) {
      setPreview(matchOrderItemsToCatalog(order.items))
    }
  }, [open, order])

  const matchedCount = useMemo(
    () => preview.filter((row) => row.matched).length,
    [preview],
  )

  if (!order) return null

  const alreadyDone = Boolean(order.stockDecremented)

  return (
    <ClayModal
      open={open}
      onOpenChange={onOpenChange}
      title={t('orders.adjustStock.title')}
      description={t('orders.adjustStock.subtitle')}
      size="lg"
      footer={
        <>
          <ClayButton variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
            {t('common.cancel')}
          </ClayButton>
          <ClayButton
            variant="primary"
            loading={submitting}
            disabled={alreadyDone || matchedCount === 0}
            leftIcon={<PackageMinus className="h-3.5 w-3.5" />}
            onClick={() => onConfirm?.(order.id)}
          >
            {t('orders.adjustStock.confirm')}
          </ClayButton>
        </>
      }
    >
      {alreadyDone ? (
        <div className="flex items-start gap-2 rounded-clay-md border border-success/25 bg-success/5 px-3 py-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
          <p className="text-sm text-clay-ink">{t('orders.adjustStock.alreadyDone')}</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {preview.map((row, idx) => (
            <li
              key={idx}
              className="flex items-start justify-between gap-3 rounded-clay-md border border-clay-border/70 bg-white/20 px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-clay-ink">
                  {row.item.name}
                  {row.item.size ? (
                    <span className="ms-1.5 font-medium text-clay-muted">· {row.item.size}</span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-xs text-clay-muted">
                  {t('orders.adjustStock.qty', { count: row.item.qty })}
                  {row.matched && row.variant
                    ? ` · ${t('orders.adjustStock.available', { count: row.variant.stockQty })}`
                    : ''}
                </p>
              </div>
              {row.matched ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t('orders.adjustStock.matched')}
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-danger">
                  <XCircle className="h-3.5 w-3.5" />
                  {t('orders.adjustStock.unmatched')}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {!alreadyDone && matchedCount === 0 && preview.length > 0 && (
        <p className="mt-3 text-xs text-clay-muted">{t('orders.adjustStock.noMatches')}</p>
      )}
    </ClayModal>
  )
}
