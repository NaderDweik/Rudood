import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { formatOrderNumber, formatOrderTime } from '../utils/format'

const STATUS_BADGE = {
  pending: 'bg-clay-secondary text-clay-ink',
  cod_confirmed: 'bg-info-soft text-clay-ink',
  shipped: 'bg-info-soft text-clay-ink',
  delivered: 'bg-success-soft text-clay-ink',
  cancelled: 'bg-clay-sunken text-clay-muted',
  issue: 'bg-danger-soft text-danger',
}

/**
 * Stitch neo-brutal order card for the list rail.
 */
export function OrderListItem({ order, selected, onSelect }) {
  const { t, i18n } = useTranslation()

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'relative w-full border-2 border-clay-ink bg-white p-4 text-start transition',
        selected
          ? 'translate-x-0.5 translate-y-0.5 shadow-[2px_2px_0_0_var(--color-clay-ink)]'
          : 'shadow-clay-raised hover:bg-clay-sunken/40',
        focusRing,
      )}
    >
      {selected ? (
        <span
          className="absolute inset-y-0 start-0 w-1 bg-clay-accent"
          aria-hidden
        />
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <span className="text-lg font-bold text-clay-ink">
          {formatOrderNumber(order.id)}
        </span>
        <span className="shrink-0 text-xs text-clay-subtle">
          {formatOrderTime(order.createdAt, i18n.language)}
        </span>
      </div>

      <p className="mt-3 mb-4 text-xl font-bold text-clay-ink">{order.customer.name}</p>

      <div className="flex items-end justify-between gap-2">
        <span className="text-lg font-bold text-clay-accent-strong">
          {t('orders.currency')} {order.total}
        </span>
        <span
          className={cn(
            'border-2 border-clay-ink px-2 py-1 text-xs font-bold',
            STATUS_BADGE[order.status] ?? 'bg-white text-clay-ink',
          )}
        >
          {t(`orders.status.${order.status}`)}
        </span>
      </div>
    </button>
  )
}
