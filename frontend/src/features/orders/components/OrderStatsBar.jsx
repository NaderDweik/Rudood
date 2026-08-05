import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'

function Stat({ value, label, tone = 'neutral' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-clay-sm px-2.5 py-1',
        tone === 'warning' && 'bg-warning-soft text-warning-strong',
        tone === 'neutral' && 'bg-clay-sunken/60 text-clay-ink',
      )}
    >
      <strong className="text-sm font-bold">{value}</strong>
      <span className="text-xs font-medium opacity-80">{label}</span>
    </span>
  )
}

export function OrderStatsBar({ stats }) {
  const { t } = useTranslation()

  return (
    <div className="shrink-0 flex flex-wrap items-center gap-2 border-b border-clay-border px-4 py-2.5">
      <span className="me-1 text-xs font-semibold uppercase tracking-wide text-clay-subtle">
        {stats.isToday ? t('orders.stats.today') : t('orders.stats.all')}
      </span>
      <Stat value={stats.pending} label={t('orders.stats.pending')} />
      <Stat
        value={stats.codWaiting}
        label={t('orders.stats.codWaiting')}
        tone={stats.codWaiting > 0 ? 'warning' : 'neutral'}
      />
      <Stat value={stats.delivered} label={t('orders.stats.delivered')} />
    </div>
  )
}
