import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { CUSTOMER_FILTERS, CUSTOMER_SORT } from '../constants'

function FilterPill({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'min-h-11 border-2 border-clay-ink px-4 py-2 text-xs font-bold transition sm:text-sm lg:min-h-0',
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

export function CustomerFilters({ tagFilter, onTagFilterChange, sort, onSortChange }) {
  const { t } = useTranslation()

  const tabs = [
    { value: CUSTOMER_FILTERS.ALL, label: t('customers.filters.all') },
    { value: CUSTOMER_FILTERS.VIP, label: t('inbox.tags.vip') },
    { value: CUSTOMER_FILTERS.NEW_LEAD, label: t('customers.filters.new') },
    { value: CUSTOMER_FILTERS.HAS_ORDERS, label: t('customers.filters.hasOrders') },
    { value: CUSTOMER_FILTERS.NO_ORDERS, label: t('customers.filters.noOrders') },
  ]

  const sortOptions = [
    { value: CUSTOMER_SORT.LAST_ACTIVE, label: t('customers.sort.lastActive') },
    { value: CUSTOMER_SORT.TOTAL_SPENT, label: t('customers.sort.totalSpent') },
    { value: CUSTOMER_SORT.NAME, label: t('customers.sort.name') },
  ]

  const sortLabel =
    sortOptions.find((o) => o.value === sort)?.label ?? t('customers.sort.label')

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <FilterPill
            key={tab.value}
            active={tagFilter === tab.value}
            onClick={() => onTagFilterChange(tab.value)}
          >
            {tab.label}
          </FilterPill>
        ))}
      </div>

      <ClayDropdown
        align="end"
        trigger={
          <button
            type="button"
            className={cn(
              'min-h-11 border-2 border-clay-ink bg-white px-3 py-2 text-xs font-bold text-clay-ink shadow-clay-icon sm:text-sm lg:min-h-0',
              focusRing,
            )}
          >
            {t('customers.sort.by', { label: sortLabel })}
          </button>
        }
      >
        {sortOptions.map((opt) => (
          <ClayDropdown.Item key={opt.value} onSelect={() => onSortChange(opt.value)}>
            {opt.label}
          </ClayDropdown.Item>
        ))}
      </ClayDropdown>
    </div>
  )
}
