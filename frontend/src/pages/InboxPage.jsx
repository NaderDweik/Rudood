import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SplitPanel } from '../components/layout/SplitPanel'
import { ErrorState } from '../components/patterns/ErrorState'
import { ClayDrawer } from '../components/ui/ClayDrawer'
import { useInbox } from '../features/inbox/hooks/useInbox'
import { ConversationList } from '../features/inbox/components/ConversationList'
import { MessageThread } from '../features/inbox/components/MessageThread'
import { CustomerPanel } from '../features/inbox/components/CustomerPanel'
import { OrderFormModal } from '../features/orders/components/OrderFormModal'
import { createOrder } from '../mocks/ordersMockApi'

export default function InboxPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const inbox = useInbox()
  const [orderFormOpen, setOrderFormOpen] = useState(false)
  const [orderPrefill, setOrderPrefill] = useState(null)
  const [creatingOrder, setCreatingOrder] = useState(false)
  const [customerDrawerOpen, setCustomerDrawerOpen] = useState(
    () => window.matchMedia('(min-width: 1024px)').matches,
  )
  const [mobileDetailOpen, setMobileDetailOpen] = useState(
    () => Boolean(location.state?.conversationId),
  )

  const selectConversation = (id) => {
    inbox.selectConversation(id)
    setMobileDetailOpen(true)
    setCustomerDrawerOpen(window.matchMedia('(min-width: 1024px)').matches)
  }

  const openOrderForm = (conversation) => {
    setOrderPrefill({
      customer: conversation.customer,
      conversationId: conversation.id,
      channel: conversation.channel,
      deliveryAddress: `${conversation.customer.city} — `,
    })
    setOrderFormOpen(true)
  }

  const handleCreateOrder = async (payload) => {
    setCreatingOrder(true)
    try {
      const created = await createOrder(payload)
      setOrderFormOpen(false)
      setOrderPrefill(null)
      navigate('/orders', { state: { orderId: created.id } })
    } finally {
      setCreatingOrder(false)
    }
  }

  if (inbox.error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <ErrorState onRetry={inbox.reload} />
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <SplitPanel
        className="min-h-0 flex-1"
        listWidth="lg:w-[25rem]"
        showDetail={mobileDetailOpen}
        onBack={() => {
          setMobileDetailOpen(false)
          setCustomerDrawerOpen(false)
        }}
        list={
          <ConversationList
            conversations={inbox.conversations}
            allConversations={inbox.allConversations}
            selectedId={inbox.selectedId}
            onSelect={selectConversation}
            statusFilter={inbox.statusFilter}
            onStatusFilterChange={inbox.setStatusFilter}
            channelFilter={inbox.channelFilter}
            onChannelFilterChange={inbox.setChannelFilter}
            search={inbox.search}
            onSearchChange={inbox.setSearch}
            loading={inbox.loading}
          />
        }
        detail={
          <div className="flex h-full min-h-0 flex-1 overflow-hidden">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <MessageThread
                conversation={inbox.selected}
                onSend={inbox.sendMessage}
                sending={inbox.sending}
                onApproveDraft={inbox.approveDraft}
                onRejectDraft={inbox.rejectDraft}
                draftBusy={inbox.draftBusy}
                customerDrawerOpen={customerDrawerOpen}
                onToggleCustomerDrawer={() => setCustomerDrawerOpen((open) => !open)}
              />
            </div>
            {inbox.selected && (
              <ClayDrawer
                open={customerDrawerOpen}
                onOpenChange={setCustomerDrawerOpen}
                showClose={false}
                size="lg"
              >
                <CustomerPanel
                  conversation={inbox.selected}
                  onSaveNotes={inbox.saveNotes}
                  onUpdateTags={inbox.updateTags}
                  savingNotes={inbox.savingNotes}
                  onCreateOrder={() => openOrderForm(inbox.selected)}
                />
              </ClayDrawer>
            )}
          </div>
        }
      />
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
