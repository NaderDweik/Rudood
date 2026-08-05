import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ArrowUpLeft } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { AnalyticsCard } from './AnalyticsCard'

const STATUS_CHIP = {
  in_stock: 'bg-success-soft text-clay-ink',
  low_stock: 'bg-clay-secondary text-clay-ink',
  out_of_stock: 'bg-danger-soft text-danger',
}

/**
 * Stitch best-sellers table.
 */
export function BestSellersTable({ products, className }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const rows = products ?? []

  return (
    <AnalyticsCard
      title={t('analytics.bestSellers.title')}
      description={t('analytics.bestSellers.subtitle')}
      className={className}
      bodyClassName="p-0"
      action={
        <button
          type="button"
          onClick={() => navigate('/catalog')}
          className={cn(
            'inline-flex items-center gap-1 text-xs font-black text-clay-accent-strong hover:underline',
            focusRing,
          )}
        >
          {t('analytics.bestSellers.viewAll')}
          <ArrowUpLeft className="h-3.5 w-3.5 rtl:rotate-90" strokeWidth={2.5} />
        </button>
      }
    >
      {rows.length === 0 ? (
        <p className="p-4 text-sm font-bold text-clay-muted">{t('analytics.bestSellers.empty')}</p>
      ) : (
        <>
          <ul className="divide-y-2 divide-clay-ink lg:hidden">
            {rows.map((row) => (
              <li key={row.name} className="flex flex-col gap-2 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-bold text-clay-ink">{row.name}</p>
                  <span className="shrink-0 text-sm font-black tabular-nums text-clay-accent-strong">
                    {row.revenue} {t('orders.currency')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-lg font-black tabular-nums text-clay-ink">
                    {row.qty}
                  </span>
                  <span
                    className={cn(
                      'inline-flex border-2 border-clay-ink px-2 py-0.5 text-[0.65rem] font-bold',
                      STATUS_CHIP[row.stockStatus] ?? 'bg-clay-sunken text-clay-muted',
                    )}
                  >
                    {t(`catalog.stockStatus.${row.stockStatus}`)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[32rem] border-collapse text-start">
              <thead className="border-b-2 border-clay-ink bg-clay-sunken">
                <tr>
                  <th className="px-4 py-3 text-start text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                    {t('analytics.bestSellers.columns.product')}
                  </th>
                  <th className="px-4 py-3 text-start text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                    {t('analytics.bestSellers.columns.revenue')}
                  </th>
                  <th className="px-4 py-3 text-center text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                    {t('analytics.bestSellers.columns.qty')}
                  </th>
                  <th className="px-4 py-3 text-start text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                    {t('analytics.bestSellers.columns.status')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name} className="border-b-2 border-clay-ink last:border-b-0">
                    <td className="px-4 py-3 text-sm font-bold text-clay-ink">{row.name}</td>
                    <td className="px-4 py-3 text-sm font-black tabular-nums text-clay-accent-strong">
                      {row.revenue} {t('orders.currency')}
                    </td>
                    <td className="px-4 py-3 text-center font-display text-lg font-black tabular-nums text-clay-ink">
                      {row.qty}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex border-2 border-clay-ink px-2 py-0.5 text-[0.65rem] font-bold',
                          STATUS_CHIP[row.stockStatus] ?? 'bg-clay-sunken text-clay-muted',
                        )}
                      >
                        {t(`catalog.stockStatus.${row.stockStatus}`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AnalyticsCard>
  )
}
