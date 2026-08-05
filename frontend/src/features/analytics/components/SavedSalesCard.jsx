import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ClayBadge } from '../../../components/ui/ClayBadge'
import { ORDER_STATUS_VARIANT } from '../../orders/constants'
import { formatOrderTime } from '../../orders/utils/format'
import { AnalyticsCard } from './AnalyticsCard'

const MAX_ORDERS = 3

export function SavedSalesCard({ savedOrders, className }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const visible = savedOrders.slice(0, MAX_ORDERS)

  return (
    <AnalyticsCard
      title={t('analytics.savedSales.title')}
      description={t('analytics.savedSales.subtitle')}
      className={className}
      fill
      dense
    >
      {visible.length === 0 ? (
        <p className="text-sm text-clay-muted">{t('analytics.savedSales.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((order) => (
            <li key={order.id}>
              <button
                type="button"
                onClick={() => navigate('/orders', { state: { orderId: order.id } })}
                className="flex w-full items-center justify-between gap-2 rounded-clay-md border border-clay-border/70 bg-white/20 px-3 py-2.5 text-start transition hover:bg-white/30"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-clay-ink">{order.customerName}</p>
                  <p className="mt-0.5 text-xs text-clay-muted">
                    {formatOrderTime(order.createdAt, i18n.language)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <ClayBadge variant={ORDER_STATUS_VARIANT[order.status] ?? 'neutral'}>
                    {t(`orders.status.${order.status}`)}
                  </ClayBadge>
                  <span className="text-sm font-bold text-clay-ink">
                    {order.total} {t('orders.currency')}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </AnalyticsCard>
  )
}
