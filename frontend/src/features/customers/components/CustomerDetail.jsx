import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { MapPin, MessageSquare, Package, Phone, Plus, ShoppingBag, StickyNote, X } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { ChannelIcon } from '../../inbox/components/ChannelIcon'
import { formatMessageTime } from '../../inbox/utils/format'
import { CUSTOMER_TAGS } from '../constants'

const ORDER_STATUS_CHIP = {
  delivered: 'bg-success-soft text-clay-ink',
  shipped: 'bg-info-soft text-clay-ink',
  pending: 'bg-clay-secondary text-clay-ink',
  cod_confirmed: 'bg-info-soft text-clay-ink',
  cancelled: 'bg-clay-sunken text-clay-muted',
  issue: 'bg-danger-soft text-danger',
}

function SectionLabel({ children }) {
  return (
    <p className="text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/55">{children}</p>
  )
}

function Fact({ value, label }) {
  return (
    <div className="min-w-0 flex-1 border-2 border-clay-ink bg-white px-2 py-2.5 text-center">
      <p className="truncate font-display text-base font-black tabular-nums text-clay-ink">{value}</p>
      <p className="mt-0.5 truncate text-[0.65rem] font-bold text-clay-muted">{label}</p>
    </div>
  )
}

/**
 * Neo-brutal customer profile — used inside CustomerDetailSheet.
 */
export function CustomerDetail({
  customer,
  onSaveNotes,
  onUpdateTags,
  savingNotes,
  onCreateOrder,
}) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [notes, setNotes] = useState('')

  useEffect(() => {
    setNotes(customer?.notes ?? '')
  }, [customer?.id, customer?.notes])

  if (!customer) return null

  const tags = customer.tags ?? []
  const availableToAdd = CUSTOMER_TAGS.filter((tag) => !tags.includes(tag))
  const canEdit = Boolean(customer.primaryConversationId)
  const isVip = tags.includes('vip')

  const addTag = (tag) => {
    if (tags.includes(tag)) return
    onUpdateTags?.([...tags, tag])
  }

  const removeTag = (tag) => {
    onUpdateTags?.(tags.filter((t) => t !== tag))
  }

  return (
    <div className="flex flex-col gap-5 p-4 text-start">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex h-14 w-14 shrink-0 items-center justify-center border-2 border-clay-ink font-display text-xl font-black shadow-clay-icon',
            isVip ? 'bg-clay-secondary text-clay-ink' : 'bg-clay-accent text-white',
          )}
        >
          {customer.name?.charAt(0) ?? '?'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-display text-xl font-black text-clay-ink">{customer.name}</h2>
            {isVip ? (
              <span className="border-2 border-clay-ink bg-clay-ink px-1.5 py-0.5 text-[0.6rem] font-bold text-clay-secondary">
                {t('inbox.tags.vip')}
              </span>
            ) : null}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-clay-muted">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {customer.city}
            </span>
            <span className="flex items-center gap-1" dir="ltr">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              {customer.phone}
            </span>
            <span className="flex items-center gap-1.5">
              {customer.channels.map((ch) => (
                <ChannelIcon key={ch} channel={ch} size="sm" />
              ))}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {customer.primaryConversationId ? (
          <ClayButton
            variant="secondary"
            size="sm"
            leftIcon={<MessageSquare className="h-4 w-4" />}
            onClick={() =>
              navigate('/inbox', {
                state: { conversationId: customer.primaryConversationId },
              })
            }
          >
            {t('customers.openChat')}
          </ClayButton>
        ) : null}
        {onCreateOrder ? (
          <ClayButton
            variant="primary"
            size="sm"
            leftIcon={<ShoppingBag className="h-4 w-4" />}
            onClick={() => onCreateOrder(customer)}
          >
            {t('orders.createOrder')}
          </ClayButton>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Fact value={customer.stats.orderCount} label={t('customers.stats.orders')} />
        <Fact
          value={`${customer.stats.totalSpent} ${t('orders.currency')}`}
          label={t('customers.stats.spent')}
        />
        <Fact value={customer.stats.messageCount} label={t('customers.stats.messages')} />
        <Fact
          value={formatMessageTime(customer.lastActiveAt, i18n.language)}
          label={t('customers.lastActiveShort')}
        />
      </div>

      <section>
        <div className="mb-2 flex items-center justify-between gap-2">
          <SectionLabel>{t('inbox.customer.tags')}</SectionLabel>
          {canEdit && availableToAdd.length > 0 ? (
            <ClayDropdown
              align="end"
              trigger={
                <button
                  type="button"
                  className={cn(
                    'inline-flex items-center gap-1 border-2 border-clay-ink bg-white px-2 py-0.5 text-[0.65rem] font-bold text-clay-ink shadow-clay-icon',
                    focusRing,
                  )}
                >
                  <Plus className="h-3 w-3" />
                  {t('inbox.customer.addTag')}
                </button>
              }
            >
              {availableToAdd.map((tag) => (
                <ClayDropdown.Item key={tag} onSelect={() => addTag(tag)}>
                  {t(`inbox.tags.${tag}`)}
                </ClayDropdown.Item>
              ))}
            </ClayDropdown>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tags.length === 0 ? (
            <p className="text-xs font-bold text-clay-muted">{t('inbox.customer.noTags')}</p>
          ) : (
            tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => canEdit && removeTag(tag)}
                disabled={!canEdit}
                className={cn(
                  'inline-flex items-center gap-1 border-2 border-clay-ink px-2 py-0.5 text-[0.65rem] font-bold disabled:cursor-default',
                  tag === 'vip' ? 'bg-clay-ink text-clay-secondary' : 'bg-clay-accent text-white',
                  focusRing,
                )}
                title={canEdit ? t('inbox.customer.removeTag') : undefined}
              >
                {t(`inbox.tags.${tag}`, { defaultValue: tag })}
                {canEdit ? <X className="h-3 w-3 opacity-80" /> : null}
              </button>
            ))
          )}
        </div>
        {customer.preferences ? (
          <p className="mt-3 border-2 border-clay-ink bg-clay-secondary/25 p-3 text-sm font-medium text-clay-ink shadow-clay-icon">
            <span className="block text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/55">
              {t('inbox.customer.preferences')}
            </span>
            {customer.preferences}
          </p>
        ) : null}
      </section>

      <section className="border-2 border-clay-ink bg-white shadow-clay-icon">
        <div className="flex items-center gap-2 border-b-2 border-clay-ink bg-clay-sunken/50 px-3 py-2">
          <StickyNote className="h-3.5 w-3.5 text-clay-ink" strokeWidth={2} />
          <SectionLabel>{t('inbox.customer.notes')}</SectionLabel>
        </div>
        <div className="p-3">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            disabled={!canEdit}
            placeholder={t('inbox.customer.notesPlaceholder')}
            className={cn(
              'w-full resize-y border-2 border-clay-ink bg-clay-sunken/30 px-3 py-2.5 text-sm font-medium text-clay-ink',
              'outline-none placeholder:text-clay-ink/40 focus:bg-white disabled:opacity-60',
              focusRing,
            )}
          />
          <p className="mt-2 text-[0.65rem] font-bold text-clay-muted">
            {canEdit ? t('inbox.customer.notesHint') : t('customers.notesReadOnly')}
          </p>
          {canEdit ? (
            <ClayButton
              variant="secondary"
              size="sm"
              className="mt-3"
              loading={savingNotes}
              onClick={() => onSaveNotes?.(notes)}
            >
              {t('common.save')}
            </ClayButton>
          ) : null}
        </div>
      </section>

      <section className="border-2 border-clay-ink bg-white shadow-clay-icon">
        <div className="flex items-center gap-2 border-b-2 border-clay-ink bg-clay-sunken/50 px-3 py-2">
          <Package className="h-3.5 w-3.5 text-clay-ink" strokeWidth={2} />
          <SectionLabel>{t('inbox.customer.orders')}</SectionLabel>
          {customer.stats.orderCount > 0 ? (
            <button
              type="button"
              onClick={() => navigate('/orders', { state: { customerId: customer.id } })}
              className="ms-auto text-[0.65rem] font-black text-clay-accent-strong hover:underline"
            >
              {t('customers.viewAllOrders')}
            </button>
          ) : null}
        </div>
        {customer.orders.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs font-bold text-clay-muted">
            {t('inbox.customer.noOrders')}
          </div>
        ) : (
          <ul className="divide-y-2 divide-clay-ink">
            {customer.orders.map((order) => (
              <li key={order.id}>
                <button
                  type="button"
                  onClick={() => navigate('/orders', { state: { orderId: order.id } })}
                  className="w-full px-3 py-3 text-start transition hover:bg-clay-sunken/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-clay-ink">{order.label}</p>
                    <span
                      className={cn(
                        'shrink-0 border-2 border-clay-ink px-1.5 py-0.5 text-[0.6rem] font-bold',
                        ORDER_STATUS_CHIP[order.status] ?? 'bg-clay-sunken text-clay-muted',
                      )}
                    >
                      {t(`orders.status.${order.status}`, {
                        defaultValue: t(`inbox.orderStatus.${order.status}`, {
                          defaultValue: order.status,
                        }),
                      })}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-clay-muted">
                    <span className="text-clay-accent-strong">
                      {order.total} {t('orders.currency')}
                    </span>
                    {' · '}
                    {formatMessageTime(order.createdAt, i18n.language)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
