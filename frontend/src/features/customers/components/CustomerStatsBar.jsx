import { useTranslation } from 'react-i18next'
import { ArrowUpRight, Sparkles, Users } from 'lucide-react'
import { cn } from '../../../lib/cn'

function KpiCard({ label, value, hint, tone = 'white', icon: Icon }) {
  return (
    <div
      className={cn(
        'relative min-w-0 flex-1 overflow-hidden border-2 border-clay-ink p-4 shadow-clay-icon',
        tone === 'yellow' && 'bg-clay-secondary',
        tone === 'pink' && 'bg-clay-accent text-white',
        tone === 'white' && 'bg-white',
      )}
    >
      {Icon ? (
        <Icon
          className={cn(
            'pointer-events-none absolute -bottom-2 -end-2 h-16 w-16 opacity-15',
            tone === 'pink' ? 'text-white' : 'text-clay-ink',
          )}
          strokeWidth={1.5}
          aria-hidden
        />
      ) : null}
      <p
        className={cn(
          'relative text-[0.65rem] font-black uppercase tracking-wide',
          tone === 'pink' ? 'text-white/80' : 'text-clay-ink/60',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          'relative mt-1 font-display text-3xl font-black tabular-nums',
          tone === 'pink' ? 'text-white' : 'text-clay-ink',
        )}
      >
        {value}
      </p>
      {hint ? (
        <p
          className={cn(
            'relative mt-2 flex items-center gap-1 text-xs font-bold',
            tone === 'pink' ? 'text-white/90' : 'text-clay-ink',
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Stitch customer KPI strip — total / new this month / VIP.
 */
export function CustomerStatsBar({ stats }) {
  const { t } = useTranslation()

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <KpiCard
        label={t('customers.stats.total')}
        value={stats.total}
        hint={
          <>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            {t('customers.stats.totalHint')}
          </>
        }
        tone="white"
        icon={Users}
      />
      <KpiCard
        label={t('customers.stats.newThisMonth')}
        value={stats.newThisMonth}
        hint={t('customers.stats.newHint')}
        tone="yellow"
      />
      <KpiCard
        label={t('customers.stats.vip')}
        value={stats.vip}
        hint={t('customers.stats.vipHint')}
        tone="pink"
        icon={Sparkles}
      />
    </div>
  )
}
