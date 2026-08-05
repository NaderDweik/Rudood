import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageSquare,
  PackageMinus,
  Phone,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { EmptyState } from '../../../components/patterns/EmptyState'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { formatOrderNumber } from '../utils/format'
import { getCodFlowState } from '../utils/timeline'
import { OrderItemsTable } from './OrderItemsTable'
import { OrderTimeline } from './OrderTimeline'
import { CodConfirmationBanner } from './CodConfirmationBanner'
import { OrderStatusActions } from './OrderStatusActions'

const STATUS_BADGE = {
  pending: 'bg-clay-secondary text-clay-ink',
  cod_confirmed: 'bg-info-soft text-clay-ink',
  shipped: 'bg-info-soft text-clay-ink',
  delivered: 'bg-success-soft text-clay-ink',
  cancelled: 'bg-clay-sunken text-clay-muted',
  issue: 'bg-danger-soft text-danger',
}

function BrutalCard({ icon: Icon, title, children, className }) {
  return (
    <section className={cn('border-2 border-clay-ink bg-white p-4 shadow-clay-sm', className)}>
      <div className="mb-3 flex items-center gap-2">
        {Icon ? <Icon className="h-4 w-4 shrink-0 text-clay-ink" strokeWidth={2} /> : null}
        <h4 className="text-sm font-bold text-clay-ink">{title}</h4>
      </div>
      {children}
    </section>
  )
}

/**
 * Stitch order detail — header actions, customer+COD row, timeline, items, address/payment.
 */
export function OrderDetail({
  order,
  onAskCod,
  onConfirmCod,
  onUpdateStatus,
  onOpenAdjustStock,
  actionBusy,
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  if (!order) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center overflow-hidden p-6">
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" strokeWidth={1.5} />}
          title={t('orders.selectOrder')}
          description={t('orders.selectOrderBody')}
        />
      </div>
    )
  }

  const { customer } = order
  const codFlow = order.paymentMethod === 'cod' ? getCodFlowState(order) : null
  const codConfirmed = Boolean(order.codConfirmed || codFlow === 'confirmed')
  const showCodCard = order.paymentMethod === 'cod' && !codConfirmed

  const openChat = () =>
    navigate('/inbox', { state: { conversationId: order.conversationId } })

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-clay-bg">
      <header className="shrink-0 border-b-2 border-clay-ink bg-white px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-black text-clay-ink">
              {formatOrderNumber(order.id)}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'border-2 border-clay-ink px-2.5 py-1 text-xs font-bold',
                  STATUS_BADGE[order.status] ?? 'bg-white',
                )}
              >
                {t(`orders.status.${order.status}`)}
              </span>
              <span className="border-2 border-clay-ink bg-clay-accent-soft px-2.5 py-1 text-xs font-bold text-clay-ink">
                {t(`orders.payment.${order.paymentMethod}`)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => onOpenAdjustStock?.(order.id)}
              className={cn(
                'inline-flex items-center gap-2 border-2 border-clay-ink bg-white px-3 py-2 text-sm font-bold shadow-clay-icon transition',
                'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm disabled:opacity-50',
                focusRing,
              )}
            >
              <PackageMinus className="h-4 w-4" strokeWidth={2} />
              {order.stockDecremented
                ? t('orders.adjustStock.done')
                : t('orders.adjustStock.action')}
            </button>
            {order.conversationId ? (
              <button
                type="button"
                onClick={openChat}
                className={cn(
                  'inline-flex items-center gap-2 border-2 border-clay-ink bg-white px-3 py-2 text-sm font-bold shadow-clay-icon transition',
                  'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
                  focusRing,
                )}
              >
                <MessageSquare className="h-4 w-4" strokeWidth={2} />
                {t('orders.openChat')}
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-3">
          <OrderStatusActions
            order={order}
            onUpdateStatus={onUpdateStatus}
            busy={actionBusy}
          />
          {order.stockDecremented ? (
            <p className="mt-2 text-xs font-bold text-success">
              {t('orders.adjustStock.stockSynced')}
            </p>
          ) : null}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div
            className={cn(
              'grid gap-4',
              showCodCard || codConfirmed ? 'lg:grid-cols-2' : 'grid-cols-1',
            )}
          >
            <BrutalCard icon={null} title={t('orders.sections.customer')}>
              <p className="text-xl font-bold text-clay-ink">{customer.name}</p>
              <div className="mt-3 space-y-1.5 text-sm font-medium text-clay-muted">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    <span className="text-clay-subtle">{t('orders.form.customerPhone')}: </span>
                    {customer.phone}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    <span className="text-clay-subtle">{t('inbox.customer.city')}: </span>
                    {customer.city}
                  </span>
                </div>
              </div>
            </BrutalCard>

            {showCodCard ? (
              <CodConfirmationBanner
                order={order}
                onAskCod={onAskCod}
                onConfirmCod={onConfirmCod}
                onCancel={(id) => onUpdateStatus?.(id, 'cancelled')}
                busy={actionBusy}
              />
            ) : null}

            {order.paymentMethod === 'cod' && codConfirmed ? (
              <div className="flex items-start gap-3 border-2 border-clay-ink bg-success-soft/60 p-4 shadow-clay-sm">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                <div>
                  <p className="font-bold text-clay-ink">{t('orders.cod.confirmedTitle')}</p>
                  <p className="mt-1 text-sm text-clay-muted">{t('orders.cod.confirmedBody')}</p>
                </div>
              </div>
            ) : null}
          </div>

          <OrderTimeline order={order} />

          <BrutalCard icon={null} title={t('orders.sections.items')} className="p-5">
            <OrderItemsTable items={order.items} />
            <div className="mt-4 space-y-2 border-t-2 border-clay-ink pt-4 text-sm">
              <div className="flex justify-between font-medium text-clay-muted">
                <span>{t('orders.subtotal')}</span>
                <span>
                  {t('orders.currency')} {order.subtotal}
                </span>
              </div>
              <div className="flex justify-between font-medium text-clay-muted">
                <span>{t('orders.deliveryFee')}</span>
                <span>
                  {t('orders.currency')} {order.deliveryFee}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-clay-ink">
                <span>{t('orders.total')}</span>
                <span>
                  {t('orders.currency')} {order.total}
                </span>
              </div>
            </div>
          </BrutalCard>

          <div className="grid gap-4 sm:grid-cols-2">
            <BrutalCard icon={Truck} title={t('orders.sections.delivery')}>
              <p className="text-sm font-bold leading-relaxed text-clay-ink">
                {order.deliveryAddress}
              </p>
            </BrutalCard>
            <BrutalCard icon={CreditCard} title={t('orders.sections.payment')}>
              <span className="inline-block border-2 border-clay-ink bg-clay-accent-soft px-2.5 py-1 text-xs font-bold text-clay-ink">
                {t(`orders.payment.${order.paymentMethod}`)}
              </span>
              {order.notes ? (
                <p className="mt-3 text-sm text-clay-muted">{order.notes}</p>
              ) : null}
            </BrutalCard>
          </div>
        </div>
      </div>
    </div>
  )
}
