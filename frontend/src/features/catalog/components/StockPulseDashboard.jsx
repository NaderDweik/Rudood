import { AlertTriangle, Ban, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'

function MetricCard({ label, value, hint, hintTone = 'muted', icon: Icon, iconClassName }) {
  return (
    <div className="flex items-end justify-between border-2 border-clay-ink bg-white p-5 shadow-clay-raised sm:p-6">
      <div className="min-w-0">
        <p className="mb-2 text-sm font-bold text-clay-muted">{label}</p>
        <h3 className="font-display text-4xl font-black leading-none tabular-nums text-clay-ink sm:text-5xl">
          {value}
        </h3>
        {hint ? (
          <p
            className={cn(
              'mt-2 text-sm font-medium',
              hintTone === 'success' && 'text-success',
              hintTone === 'danger' && 'text-danger',
              hintTone === 'muted' && 'text-clay-muted',
            )}
          >
            {hint}
          </p>
        ) : null}
      </div>
      <Icon
        className={cn('h-12 w-12 shrink-0 opacity-40 sm:h-14 sm:w-14', iconClassName)}
        strokeWidth={1.5}
        aria-hidden
      />
    </div>
  )
}

/**
 * Stitch-style "نبض المخزون" — three neo-brutal metric cards.
 */
export function StockPulseDashboard({ stats }) {
  const { t } = useTranslation()

  return (
    <section className="space-y-5">
      <h2 className="flex items-center gap-3 font-display text-2xl font-black text-clay-ink">
        <span className="h-8 w-1.5 shrink-0 bg-clay-accent" aria-hidden />
        {t('catalog.pulse.title')}
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <MetricCard
          label={t('catalog.pulse.bestSellers')}
          value={stats.unitsSold ?? 0}
          hint={t('catalog.pulse.bestSellersHint')}
          hintTone="success"
          icon={TrendingUp}
          iconClassName="text-clay-secondary"
        />
        <MetricCard
          label={t('catalog.pulse.criticalLow')}
          value={stats.lowStock ?? 0}
          hint={t('catalog.pulse.criticalLowHint')}
          hintTone="danger"
          icon={AlertTriangle}
          iconClassName="text-danger"
        />
        <MetricCard
          label={t('catalog.pulse.soldOut')}
          value={stats.outOfStock ?? 0}
          hint={t('catalog.pulse.soldOutHint')}
          hintTone="muted"
          icon={Ban}
          iconClassName="text-clay-ink"
        />
      </div>
    </section>
  )
}
