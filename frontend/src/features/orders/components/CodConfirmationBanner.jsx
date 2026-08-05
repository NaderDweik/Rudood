import { useTranslation } from 'react-i18next'
import { HelpCircle } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { getCodFlowState } from '../utils/timeline'

/**
 * Stitch COD confirmation card — cancel + confirm actions.
 */
export function CodConfirmationBanner({
  order,
  onAskCod,
  onConfirmCod,
  onCancel,
  busy,
}) {
  const { t } = useTranslation()

  if (!order || order.paymentMethod !== 'cod') return null

  const flow = getCodFlowState(order)
  const isConfirmed = order.codConfirmed || flow === 'confirmed'
  const isTerminal = ['shipped', 'delivered', 'cancelled'].includes(order.status)

  if (isConfirmed || isTerminal) return null

  const body =
    flow === 'pending'
      ? t('orders.cod.pendingBody')
      : flow === 'asked'
        ? t('orders.cod.askedBody')
        : t('orders.cod.awaitingBody')

  return (
    <div className="flex h-full flex-col border-2 border-clay-ink bg-clay-sunken/50 p-4 shadow-clay-sm">
      <div className="mb-3 flex items-start gap-2">
        <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-clay-ink" strokeWidth={2} />
        <div>
          <p className="font-bold text-clay-ink">{t('orders.cod.trackerTitle')}</p>
          <p className="mt-1 text-sm leading-snug text-clay-muted">{body}</p>
        </div>
      </div>
      <div className="mt-auto flex flex-wrap gap-2">
        {onCancel && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onCancel(order.id)}
            className={cn(
              'border-2 border-clay-ink bg-white px-3 py-2 text-sm font-bold text-clay-ink shadow-clay-icon transition',
              'hover:bg-clay-sunken disabled:opacity-50',
              focusRing,
            )}
          >
            {t('orders.actions.markCancelled')}
          </button>
        )}
        {flow === 'pending' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAskCod?.(order.id)}
            className={cn(
              'border-2 border-clay-ink bg-clay-accent px-3 py-2 text-sm font-bold text-clay-ink shadow-clay-icon transition',
              'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm disabled:opacity-50',
              focusRing,
            )}
          >
            {t('orders.actions.askCod')}
          </button>
        )}
        {(flow === 'awaiting' || flow === 'asked') && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onConfirmCod?.(order.id)}
            className={cn(
              'border-2 border-clay-ink bg-clay-accent px-3 py-2 text-sm font-bold text-clay-ink shadow-clay-icon transition',
              'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm disabled:opacity-50',
              focusRing,
            )}
          >
            {t('orders.cod.customerSaidYes')}
          </button>
        )}
      </div>
    </div>
  )
}
