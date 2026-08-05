import { useTranslation } from 'react-i18next'
import { FilterChip } from '../../../components/patterns/FilterChip'
import { FilterMenu } from '../../../components/patterns/FilterMenu'
import { ORDER_FILTERS, PAYMENT_FILTERS } from '../constants'

export function OrderFilters({
  statusFilter,
  onStatusFilterChange,
  paymentFilter,
  onPaymentFilterChange,
}) {
  const { t } = useTranslation()

  const statusTabs = [
    { value: ORDER_FILTERS.ALL, label: t('orders.filters.all') },
    { value: ORDER_FILTERS.PENDING, label: t('orders.filters.pending') },
    { value: ORDER_FILTERS.COD_CONFIRMED, label: t('orders.filters.codConfirmed') },
    { value: ORDER_FILTERS.SHIPPED, label: t('orders.filters.shipped') },
    { value: ORDER_FILTERS.DELIVERED, label: t('orders.filters.delivered') },
    { value: ORDER_FILTERS.CANCELLED_ISSUE, label: t('orders.filters.cancelledIssue') },
  ]

  const paymentTabs = [
    { value: PAYMENT_FILTERS.ALL, label: t('orders.paymentFilters.all') },
    { value: PAYMENT_FILTERS.COD, label: t('orders.payment.cod') },
    { value: PAYMENT_FILTERS.CLIQ, label: t('orders.payment.cliq') },
    { value: PAYMENT_FILTERS.TRANSFER, label: t('orders.payment.transfer') },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-clay-border p-3">
      <div className="flex flex-1 flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <FilterChip
            key={tab.value}
            active={statusFilter === tab.value}
            onClick={() => onStatusFilterChange(tab.value)}
          >
            {tab.label}
          </FilterChip>
        ))}
      </div>
      <FilterMenu
        label={t('orders.paymentFilters.label')}
        value={paymentFilter}
        options={paymentTabs}
        onChange={onPaymentFilterChange}
      />
    </div>
  )
}
