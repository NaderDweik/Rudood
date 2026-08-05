import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'

function Stat({ value, label, tone = 'neutral' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-clay-sm px-2.5 py-1',
        tone === 'warning' && 'bg-warning-soft text-warning-strong',
        tone === 'danger' && 'bg-danger-soft text-danger',
        tone === 'neutral' && 'bg-clay-sunken/60 text-clay-ink',
      )}
    >
      <strong className="text-sm font-bold">{value}</strong>
      <span className="text-xs font-medium opacity-80">{label}</span>
    </span>
  )
}

/**
 * Quiet at-a-glance summary. Low/out-of-stock counts deliberately live in
 * StockPulse only (below) — showing the same two numbers twice reads as
 * noise, and the pulse strip is the actionable one of the two.
 */
export function CatalogStatsBar({ stats }) {
  const { t } = useTranslation()

  return (
    <div className="shrink-0 flex flex-wrap items-center gap-2 border-b border-clay-border px-4 py-2.5">
      <Stat value={stats.active} label={t('catalog.stats.active')} />
      <Stat value={stats.onDiscount} label={t('catalog.stats.onDiscount')} />
      {(stats.waitlist ?? 0) > 0 && <Stat value={stats.waitlist} label={t('catalog.stats.waitlist')} />}
    </div>
  )
}
