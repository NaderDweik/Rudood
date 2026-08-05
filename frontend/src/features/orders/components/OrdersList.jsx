import { useTranslation } from 'react-i18next'
import { ClaySkeleton } from '../../../components/ui/ClaySkeleton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ORDER_FILTERS, PAYMENT_FILTERS } from '../constants'
import { OrderListItem } from './OrderListItem'

function PulsePill({ active, count, label, tone = 'ink', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={`${count} ${label}`}
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 border-2 border-clay-ink px-1.5 py-2 text-center transition',
        'rounded-full',
        active && 'shadow-clay-icon',
        tone === 'ink' && (active ? 'bg-clay-ink text-white' : 'bg-white text-clay-ink'),
        tone === 'yellow' &&
          (active ? 'bg-clay-secondary text-clay-ink' : 'bg-clay-secondary/20 text-clay-ink'),
        tone === 'success' &&
          (active ? 'bg-success text-white' : 'bg-success-soft text-clay-ink'),
        focusRing,
      )}
    >
      <span className="flex items-center gap-1">
        <span
          className={cn(
            'h-1.5 w-1.5 shrink-0 rounded-full',
            tone === 'ink' && (active ? 'bg-white' : 'bg-clay-ink'),
            tone === 'yellow' && 'bg-clay-secondary-strong',
            tone === 'success' && (active ? 'bg-white' : 'bg-success'),
          )}
          aria-hidden
        />
        <span className="text-sm font-black tabular-nums leading-none">{count}</span>
      </span>
      <span className="w-full truncate text-[0.65rem] font-bold leading-tight">{label}</span>
    </button>
  )
}

/**
 * Stitch orders list — نبض الطلبات + pulse pills + brutal order cards.
 * Search + New order live in shared AppHeader.
 */
export function OrdersList({
  orders,
  selectedId,
  onSelect,
  statusFilter,
  onStatusFilterChange,
  paymentFilter,
  onPaymentFilterChange,
  loading,
  stats,
}) {
  const { t } = useTranslation()

  const paymentTabs = [
    { value: PAYMENT_FILTERS.ALL, label: t('orders.paymentFilters.all') },
    { value: PAYMENT_FILTERS.COD, label: t('orders.payment.cod') },
    { value: PAYMENT_FILTERS.CLIQ, label: t('orders.payment.cliq') },
    { value: PAYMENT_FILTERS.TRANSFER, label: t('orders.payment.transfer') },
  ]

  const moreStatus = [
    { value: ORDER_FILTERS.ALL, label: t('orders.filters.all') },
    { value: ORDER_FILTERS.COD_CONFIRMED, label: t('orders.filters.codConfirmed') },
    { value: ORDER_FILTERS.SHIPPED, label: t('orders.filters.shipped') },
    { value: ORDER_FILTERS.CANCELLED_ISSUE, label: t('orders.filters.cancelledIssue') },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-clay-bg">
      <div className="shrink-0 border-b-2 border-clay-ink bg-white p-4">
        <h2 className="mb-4 font-display text-2xl font-black text-clay-ink">
          {t('orders.pulse.title')}
        </h2>

        <div className="flex w-full gap-1.5">
          <PulsePill
            count={stats?.pending ?? 0}
            label={t('orders.stats.pending')}
            tone="ink"
            active={statusFilter === ORDER_FILTERS.PENDING}
            onClick={() =>
              onStatusFilterChange(
                statusFilter === ORDER_FILTERS.PENDING
                  ? ORDER_FILTERS.ALL
                  : ORDER_FILTERS.PENDING,
              )
            }
          />
          <PulsePill
            count={stats?.codWaiting ?? 0}
            label={t('orders.stats.codWaiting')}
            tone="yellow"
            active={
              statusFilter === ORDER_FILTERS.PENDING &&
              paymentFilter === PAYMENT_FILTERS.COD
            }
            onClick={() => {
              const active =
                statusFilter === ORDER_FILTERS.PENDING &&
                paymentFilter === PAYMENT_FILTERS.COD
              if (active) {
                onStatusFilterChange(ORDER_FILTERS.ALL)
                onPaymentFilterChange(PAYMENT_FILTERS.ALL)
              } else {
                onStatusFilterChange(ORDER_FILTERS.PENDING)
                onPaymentFilterChange(PAYMENT_FILTERS.COD)
              }
            }}
          />
          <PulsePill
            count={stats?.delivered ?? 0}
            label={t('orders.stats.delivered')}
            tone="success"
            active={statusFilter === ORDER_FILTERS.DELIVERED}
            onClick={() =>
              onStatusFilterChange(
                statusFilter === ORDER_FILTERS.DELIVERED
                  ? ORDER_FILTERS.ALL
                  : ORDER_FILTERS.DELIVERED,
              )
            }
          />
        </div>

        <div className="mt-3 flex gap-2">
          <ClayDropdown
            align="start"
            trigger={
              <button
                type="button"
                className={cn(
                  'min-h-11 border-2 border-clay-ink bg-white px-2.5 py-1 text-xs font-bold shadow-clay-icon lg:min-h-0',
                  focusRing,
                )}
              >
                {t('orders.filters.moreLabel')}
              </button>
            }
          >
            {moreStatus.map((opt) => (
              <ClayDropdown.Item
                key={opt.value}
                onSelect={() => onStatusFilterChange(opt.value)}
              >
                {opt.label}
              </ClayDropdown.Item>
            ))}
          </ClayDropdown>
          <ClayDropdown
            align="start"
            trigger={
              <button
                type="button"
                className={cn(
                  'min-h-11 border-2 border-clay-ink bg-white px-2.5 py-1 text-xs font-bold shadow-clay-icon lg:min-h-0',
                  focusRing,
                )}
              >
                {t('orders.paymentFilters.label')}
              </button>
            }
          >
            {paymentTabs.map((opt) => (
              <ClayDropdown.Item
                key={opt.value}
                onSelect={() => onPaymentFilterChange(opt.value)}
              >
                {opt.label}
              </ClayDropdown.Item>
            ))}
          </ClayDropdown>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <ClaySkeleton key={i} className="h-28 border-2 border-clay-ink" />
          ))
        ) : orders.length === 0 ? (
          <p className="border-2 border-dashed border-clay-ink p-6 text-center text-sm font-bold text-clay-muted">
            {t('orders.noResults')}
          </p>
        ) : (
          orders.map((order) => (
            <OrderListItem
              key={order.id}
              order={order}
              selected={order.id === selectedId}
              onSelect={() => onSelect(order.id)}
            />
          ))
        )}
      </div>
    </div>
  )
}
