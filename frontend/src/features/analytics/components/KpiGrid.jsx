import { useTranslation } from 'react-i18next'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { cn } from '../../../lib/cn'

function Delta({ value }) {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-black text-success">
        <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.5} />
        {value}%
      </span>
    )
  }
  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-black text-danger">
        <TrendingDown className="h-3.5 w-3.5" strokeWidth={2.5} />
        {Math.abs(value)}%
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-black text-clay-muted">
      <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
      0%
    </span>
  )
}

function KpiCard({ label, value, delta, tone = 'white' }) {
  return (
    <div
      className={cn(
        'relative min-w-0 overflow-hidden border-2 border-clay-ink p-4 shadow-clay-icon',
        tone === 'accent' && 'bg-clay-accent text-white',
        tone === 'yellow' && 'bg-clay-secondary text-clay-ink',
        tone === 'ink' && 'bg-clay-ink text-white',
        tone === 'white' && 'bg-white text-clay-ink',
      )}
    >
      <p
        className={cn(
          'text-[0.65rem] font-black uppercase tracking-wide',
          tone === 'accent' || tone === 'ink' ? 'text-white/75' : 'text-clay-ink/55',
        )}
      >
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-black tabular-nums sm:text-3xl">{value}</p>
      <div
        className={cn(
          'mt-3 inline-flex border-2 border-clay-ink px-2 py-0.5',
          tone === 'accent' && 'border-white/40 bg-white/15',
          tone === 'ink' && 'border-white/30 bg-white/10',
          tone === 'yellow' && 'bg-white/50',
          tone === 'white' && 'bg-clay-sunken/60',
        )}
      >
        <Delta value={delta} />
      </div>
    </div>
  )
}

/**
 * Stitch KPI strip — total sales · orders · conversion · AOV.
 */
export function KpiGrid({ kpis, className }) {
  const { t } = useTranslation()

  return (
    <div className={cn('grid gap-3 sm:grid-cols-2 xl:grid-cols-4', className)}>
      <KpiCard
        tone="accent"
        label={t('analytics.kpis.totalSales')}
        value={`${kpis.totalSales} ${t('orders.currency')}`}
        delta={kpis.totalSalesDelta}
      />
      <KpiCard
        tone="yellow"
        label={t('analytics.kpis.orders')}
        value={kpis.orders}
        delta={kpis.ordersDelta}
      />
      <KpiCard
        tone="white"
        label={t('analytics.kpis.conversion')}
        value={`${kpis.conversion}%`}
        delta={kpis.conversionDelta}
      />
      <KpiCard
        tone="ink"
        label={t('analytics.kpis.aov')}
        value={`${kpis.aov} ${t('orders.currency')}`}
        delta={kpis.aovDelta}
      />
    </div>
  )
}
