import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SplitPanel } from '../components/layout/SplitPanel'
import { ErrorState } from '../components/patterns/ErrorState'
import { useToast } from '../components/ui/toast-context'
import { useTranslation } from 'react-i18next'
import {
  registerShellActions,
  setShellSearch,
} from '../components/layout/shellChromeBridge'
import { useOrders } from '../features/orders/hooks/useOrders'
import { OrdersList } from '../features/orders/components/OrdersList'
import { OrderDetail } from '../features/orders/components/OrderDetail'
import { OrderFormModal } from '../features/orders/components/OrderFormModal'
import { OrderAdjustStockModal } from '../features/orders/components/OrderAdjustStockModal'

export default function OrdersPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const orders = useOrders()
  const location = useLocation()
  const navigate = useNavigate()
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [mobileDetailOpen, setMobileDetailOpen] = useState(
    () => Boolean(location.state?.orderId || location.state?.customerId),
  )

  useEffect(() => {
    registerShellActions({ createOrder: orders.openCreateForm })
    return () => registerShellActions({ createOrder: null })
  }, [orders.openCreateForm])

  useEffect(() => {
    setShellSearch({ value: orders.search, onChange: orders.setSearch })
    return () => setShellSearch(null)
  }, [orders.search, orders.setSearch])

  useEffect(() => {
    if (!location.state?.openCreate) return
    orders.openCreateForm()
    navigate('.', { replace: true, state: {} })
  }, [location.state?.openCreate, orders.openCreateForm, navigate])

  const selectOrder = (id) => {
    orders.selectOrder(id)
    setMobileDetailOpen(true)
  }

  if (orders.error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <ErrorState onRetry={orders.reload} />
      </div>
    )
  }

  const handleAdjustConfirm = async (id) => {
    await orders.adjustStock(id)
    setAdjustOpen(false)
    toast.success(t('orders.adjustStock.success'))
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <SplitPanel
        className="min-h-0 flex-1"
        listWidth="lg:w-96"
        showDetail={mobileDetailOpen}
        onBack={() => setMobileDetailOpen(false)}
        list={
          <OrdersList
            orders={orders.orders}
            selectedId={orders.selectedId}
            onSelect={selectOrder}
            statusFilter={orders.statusFilter}
            onStatusFilterChange={orders.setStatusFilter}
            paymentFilter={orders.paymentFilter}
            onPaymentFilterChange={orders.setPaymentFilter}
            loading={orders.loading}
            stats={orders.stats}
          />
        }
        detail={
          <OrderDetail
            order={orders.selected}
            onAskCod={orders.askCod}
            onConfirmCod={orders.confirmCod}
            onUpdateStatus={orders.updateStatus}
            onOpenAdjustStock={() => setAdjustOpen(true)}
            actionBusy={orders.actionBusy}
          />
        }
      />
      <OrderFormModal
        open={orders.formOpen}
        onOpenChange={(open) => !open && orders.closeCreateForm()}
        prefill={orders.formPrefill}
        onSubmit={orders.createOrder}
        submitting={orders.creating}
      />
      <OrderAdjustStockModal
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        order={orders.selected}
        onConfirm={handleAdjustConfirm}
        submitting={orders.actionBusy}
      />
    </div>
  )
}
