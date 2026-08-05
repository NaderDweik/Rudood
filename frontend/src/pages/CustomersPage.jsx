import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { UserPlus } from 'lucide-react'
import { ErrorState } from '../components/patterns/ErrorState'
import { ClayButton } from '../components/ui/ClayButton'
import { useToast } from '../components/ui/toast-context'
import { setShellSearch } from '../components/layout/shellChromeBridge'
import { useCustomers } from '../features/customers/hooks/useCustomers'
import { CustomersList } from '../features/customers/components/CustomersList'
import { CustomerDetail } from '../features/customers/components/CustomerDetail'
import { CustomerDetailSheet } from '../features/customers/components/CustomerDetailSheet'
import { CustomerStatsBar } from '../features/customers/components/CustomerStatsBar'
import { OrderFormModal } from '../features/orders/components/OrderFormModal'
import { createOrder } from '../mocks/ordersMockApi'

export default function CustomersPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const customers = useCustomers()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [orderFormOpen, setOrderFormOpen] = useState(false)
  const [orderPrefill, setOrderPrefill] = useState(null)
  const [creatingOrder, setCreatingOrder] = useState(false)

  useEffect(() => {
    setShellSearch({ value: customers.search, onChange: customers.setSearch })
    return () => setShellSearch(null)
  }, [customers.search, customers.setSearch])

  useEffect(() => {
    if (location.state?.customerId && !customers.loading && customers.selected) {
      setSheetOpen(true)
    }
  }, [location.state?.customerId, customers.loading, customers.selected])

  const selectAndOpen = (id) => {
    customers.selectCustomer(id)
    setSheetOpen(true)
  }

  const openOrderForm = (customer) => {
    setOrderPrefill({
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        city: customer.city,
      },
      conversationId: customer.primaryConversationId,
      channel: customer.channels[0] ?? 'whatsapp',
      deliveryAddress: `${customer.city} — `,
    })
    setOrderFormOpen(true)
  }

  const handleCreateOrder = async (payload) => {
    setCreatingOrder(true)
    try {
      const created = await createOrder(payload)
      setOrderFormOpen(false)
      setOrderPrefill(null)
      await customers.reload()
      navigate('/orders', { state: { orderId: created.id } })
    } finally {
      setCreatingOrder(false)
    }
  }

  if (customers.error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <ErrorState onRetry={customers.reload} />
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-clay-bg">
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-black text-clay-ink sm:text-3xl">
                {t('customers.heading')}
              </h1>
              <p className="mt-1 text-sm font-medium text-clay-muted">{t('customers.subtitle')}</p>
            </div>
            <ClayButton
              variant="primary"
              size="sm"
              leftIcon={<UserPlus className="h-4 w-4" />}
              onClick={() => toast.success(t('common.comingSoon'))}
            >
              {t('customers.newCustomer')}
            </ClayButton>
          </div>

          <CustomerStatsBar stats={customers.stats} />

          <CustomersList
            customers={customers.customers}
            selectedId={sheetOpen ? customers.selectedId : null}
            onSelect={selectAndOpen}
            tagFilter={customers.tagFilter}
            onTagFilterChange={customers.setTagFilter}
            sort={customers.sort}
            onSortChange={customers.setSort}
            search={customers.search}
            loading={customers.loading}
            onCreateOrder={openOrderForm}
          />
        </div>
      </div>

      <CustomerDetailSheet
        open={sheetOpen && Boolean(customers.selected)}
        onOpenChange={setSheetOpen}
        title={customers.selected?.name}
      >
        <CustomerDetail
          customer={customers.selected}
          onSaveNotes={customers.saveNotes}
          onUpdateTags={customers.updateTags}
          savingNotes={customers.savingNotes}
          onCreateOrder={openOrderForm}
        />
      </CustomerDetailSheet>

      <OrderFormModal
        open={orderFormOpen}
        onOpenChange={(open) => {
          if (!open) {
            setOrderFormOpen(false)
            setOrderPrefill(null)
          }
        }}
        prefill={orderPrefill}
        onSubmit={handleCreateOrder}
        submitting={creatingOrder}
      />
    </div>
  )
}
