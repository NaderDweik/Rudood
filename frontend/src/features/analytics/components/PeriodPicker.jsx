import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ANALYTICS_PERIODS } from '../constants'

function PeriodPill({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'min-h-11 border-2 border-clay-ink px-3 py-1.5 text-xs font-bold transition sm:text-sm lg:min-h-0',
        active
          ? 'bg-clay-ink text-white shadow-clay-icon'
          : 'bg-white text-clay-ink hover:bg-clay-secondary/20',
        focusRing,
      )}
    >
      {children}
    </button>
  )
}

export function PeriodPicker({ period, onChange }) {
  const { t } = useTranslation()

  const tabs = [
    { value: ANALYTICS_PERIODS.TODAY, label: t('analytics.periods.today') },
    { value: ANALYTICS_PERIODS.WEEK, label: t('analytics.periods.week') },
    { value: ANALYTICS_PERIODS.MONTH, label: t('analytics.periods.month') },
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <PeriodPill
          key={tab.value}
          active={period === tab.value}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
        </PeriodPill>
      ))}
    </div>
  )
}
