import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'

export function OrderStatusActions({ order, onUpdateStatus, busy }) {
  const { t } = useTranslation()

  if (!order) return null

  const { status, paymentMethod } = order
  const terminal = ['delivered', 'cancelled'].includes(status)

  if (terminal) return null

  const actions = []

  if (status === 'cod_confirmed') {
    actions.push({
      key: 'ship',
      label: t('orders.actions.markShipped'),
      tone: 'primary',
      onClick: () => onUpdateStatus(order.id, 'shipped'),
    })
  }

  if (paymentMethod !== 'cod' && status === 'pending') {
    actions.push({
      key: 'ship',
      label: t('orders.actions.markShipped'),
      tone: 'secondary',
      onClick: () => onUpdateStatus(order.id, 'shipped'),
    })
  }

  if (status === 'shipped') {
    actions.push({
      key: 'deliver',
      label: t('orders.actions.markDelivered'),
      tone: 'primary',
      onClick: () => onUpdateStatus(order.id, 'delivered'),
    })
  }

  if (!['cancelled', 'delivered'].includes(status)) {
    actions.push({
      key: 'cancel',
      label: t('orders.actions.markCancelled'),
      tone: 'ghost',
      onClick: () => onUpdateStatus(order.id, 'cancelled'),
    })
  }

  if (status === 'shipped') {
    actions.push({
      key: 'issue',
      label: t('orders.actions.markIssue'),
      tone: 'ghost',
      onClick: () => onUpdateStatus(order.id, 'issue'),
    })
  }

  if (actions.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action.key}
          type="button"
          disabled={busy}
          onClick={action.onClick}
          className={cn(
            'border-2 border-clay-ink px-3 py-2 text-sm font-bold shadow-clay-icon transition',
            'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
            'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            action.tone === 'primary' && 'bg-clay-accent text-clay-ink',
            action.tone === 'secondary' && 'bg-clay-secondary text-clay-ink',
            action.tone === 'ghost' && 'bg-white text-clay-ink',
            focusRing,
          )}
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}
