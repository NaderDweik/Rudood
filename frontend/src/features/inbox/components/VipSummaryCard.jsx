import { useTranslation } from 'react-i18next'
import { Crown } from 'lucide-react'

/**
 * Stitch VIP summary card — order count + spend for tagged VIP customers.
 */
export function VipSummaryCard({ customer }) {
  const { t } = useTranslation()
  const orders = customer?.orders ?? []
  const orderCount = orders.length
  const totalSpent = orders.reduce((sum, o) => sum + (o.total ?? 0), 0)

  if (!customer) return null

  return (
    <div className="border-2 border-clay-ink bg-clay-secondary p-4 shadow-clay-icon">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center border-2 border-clay-ink bg-white">
          <Crown className="h-4 w-4 text-clay-ink" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-clay-ink/70">
            {t('inbox.vip.badge')}
          </p>
          <p className="truncate font-display text-base font-black text-clay-ink">
            {customer.name}
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-3">
        <div className="flex-1 border-2 border-clay-ink bg-white px-3 py-2">
          <p className="text-[0.65rem] font-bold text-clay-muted">{t('inbox.vip.orders')}</p>
          <p className="text-lg font-black tabular-nums text-clay-ink">{orderCount}</p>
        </div>
        <div className="flex-1 border-2 border-clay-ink bg-white px-3 py-2">
          <p className="text-[0.65rem] font-bold text-clay-muted">{t('inbox.vip.spent')}</p>
          <p className="text-lg font-black tabular-nums text-clay-ink">
            {totalSpent} {t('inbox.currency')}
          </p>
        </div>
      </div>
    </div>
  )
}
