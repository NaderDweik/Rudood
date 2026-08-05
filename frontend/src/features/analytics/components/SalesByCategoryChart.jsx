import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { AnalyticsCard } from './AnalyticsCard'

const BAR_TONES = ['bg-clay-accent', 'bg-clay-secondary', 'bg-success', 'bg-info', 'bg-clay-ink']

/**
 * Stitch sales-by-category horizontal bars.
 */
export function SalesByCategoryChart({ categories, className }) {
  const { t } = useTranslation()
  const rows = categories ?? []

  return (
    <AnalyticsCard
      title={t('analytics.salesByCategory.title')}
      description={t('analytics.salesByCategory.subtitle')}
      className={className}
    >
      {rows.length === 0 ? (
        <p className="text-sm font-bold text-clay-muted">{t('analytics.salesByCategory.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((row, i) => (
            <li key={row.category}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="truncate text-sm font-bold text-clay-ink">
                  {t(`analytics.categories.${row.category}`, { defaultValue: row.category })}
                </span>
                <span className="shrink-0 text-sm font-black tabular-nums text-clay-ink">
                  {row.percent}%
                </span>
              </div>
              <div className="h-4 border-2 border-clay-ink bg-clay-sunken/50">
                <div
                  className={cn('h-full border-e-2 border-clay-ink', BAR_TONES[i % BAR_TONES.length])}
                  style={{ width: `${Math.max(row.percent, 4)}%` }}
                />
              </div>
              <p className="mt-1 text-[0.65rem] font-bold text-clay-muted">
                {row.revenue} {t('orders.currency')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </AnalyticsCard>
  )
}
