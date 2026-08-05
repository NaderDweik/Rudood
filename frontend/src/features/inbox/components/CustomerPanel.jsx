import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MapPin, Package, Phone, Plus, ShoppingBag, StickyNote, X } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { ChannelIcon } from './ChannelIcon'
import { formatMessageTime } from '../utils/format'
import { WaitlistFromChatButton } from './WaitlistFromChatButton'

const ALL_TAGS = ['new_lead', 'waiting_payment', 'complaint', 'vip']

const ORDER_STATUS_CHIP = {
  delivered: 'bg-success-soft text-clay-ink',
  shipped: 'bg-info-soft text-clay-ink',
  pending: 'bg-clay-secondary text-clay-ink',
  issue: 'bg-danger-soft text-danger',
}

function SectionLabel({ children, className }) {
  return (
    <p
      className={cn(
        'text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/55',
        className,
      )}
    >
      {children}
    </p>
  )
}

/**
 * Neo-brutal customer context panel — matches Stitch inbox chrome.
 */
export function CustomerPanel({
  conversation,
  onSaveNotes,
  onUpdateTags,
  savingNotes,
  onCreateOrder,
}) {
  const { t, i18n } = useTranslation()
  const [notes, setNotes] = useState('')

  useEffect(() => {
    setNotes(conversation?.customer?.notes ?? '')
  }, [conversation?.id, conversation?.customer?.notes])

  if (!conversation) return null

  const { customer, channel, tags = [] } = conversation
  const orders = customer.orders ?? []
  const availableToAdd = ALL_TAGS.filter((tag) => !tags.includes(tag))

  const addTag = (tag) => {
    if (tags.includes(tag)) return
    onUpdateTags?.([...tags, tag])
  }

  const removeTag = (tag) => {
    onUpdateTags?.(tags.filter((t) => t !== tag))
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-start">
      <header className="shrink-0 border-b-2 border-clay-ink px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-clay-ink bg-clay-secondary font-display text-lg font-black text-clay-ink shadow-clay-icon">
            {customer.name?.charAt(0) ?? '?'}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-black text-clay-ink">
              {customer.name}
            </h2>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-clay-muted">
              <ChannelIcon channel={channel} />
              <span>{t(`inbox.channels.${channel}`)}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <dl className="grid gap-2">
          <div className="flex items-center gap-3 border-2 border-clay-ink bg-clay-sunken/40 px-3 py-2.5">
            <Phone className="h-4 w-4 shrink-0 text-clay-ink" strokeWidth={2} />
            <div className="min-w-0">
              <dt className="text-[0.65rem] font-bold text-clay-muted">{t('inbox.customer.phone')}</dt>
              <dd className="truncate text-sm font-bold text-clay-ink" dir="ltr">
                {customer.phone}
              </dd>
            </div>
          </div>
          <div className="flex items-center gap-3 border-2 border-clay-ink bg-clay-sunken/40 px-3 py-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-clay-ink" strokeWidth={2} />
            <div className="min-w-0">
              <dt className="text-[0.65rem] font-bold text-clay-muted">{t('inbox.customer.city')}</dt>
              <dd className="truncate text-sm font-bold text-clay-ink">{customer.city}</dd>
            </div>
          </div>
          {customer.firstContactAt ? (
            <div className="border-2 border-clay-ink bg-white px-3 py-2.5">
              <dt className="text-[0.65rem] font-bold text-clay-muted">{t('inbox.customer.since')}</dt>
              <dd className="text-sm font-bold text-clay-ink">
                {formatMessageTime(customer.firstContactAt, i18n.language)}
              </dd>
            </div>
          ) : null}
        </dl>

        <section>
          <div className="mb-2 flex items-center justify-between gap-2">
            <SectionLabel className="mb-0">{t('inbox.customer.tags')}</SectionLabel>
            {availableToAdd.length > 0 ? (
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
                  onClick={() => removeTag(tag)}
                  title={t('inbox.customer.removeTag')}
                  className={cn(
                    'inline-flex items-center gap-1 border-2 border-clay-ink bg-clay-accent px-2 py-0.5 text-[0.65rem] font-bold text-white',
                    focusRing,
                  )}
                >
                  {t(`inbox.tags.${tag}`, { defaultValue: tag })}
                  <X className="h-3 w-3 opacity-80" />
                </button>
              ))
            )}
          </div>
        </section>

        {customer.preferences ? (
          <section className="border-2 border-clay-ink bg-clay-secondary/25 p-3 shadow-clay-icon">
            <SectionLabel className="mb-1.5">{t('inbox.customer.preferences')}</SectionLabel>
            <p className="text-sm font-medium leading-relaxed text-clay-ink">
              {customer.preferences}
            </p>
          </section>
        ) : null}

        <div className="flex flex-col gap-2">
          {onCreateOrder ? (
            <ClayButton
              variant="primary"
              size="sm"
              fullWidth
              leftIcon={<ShoppingBag className="h-4 w-4" />}
              onClick={onCreateOrder}
            >
              {t('orders.createOrder')}
            </ClayButton>
          ) : null}
          <WaitlistFromChatButton conversation={conversation} />
        </div>

        <section className="border-2 border-clay-ink bg-white shadow-clay-icon">
          <div className="flex items-center gap-2 border-b-2 border-clay-ink bg-clay-sunken/50 px-3 py-2">
            <StickyNote className="h-3.5 w-3.5 text-clay-ink" strokeWidth={2} />
            <SectionLabel className="mb-0">{t('inbox.customer.notes')}</SectionLabel>
          </div>
          <div className="p-3">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder={t('inbox.customer.notesPlaceholder')}
              className={cn(
                'w-full resize-y border-2 border-clay-ink bg-clay-sunken/30 px-3 py-2.5 text-sm font-medium text-clay-ink',
                'outline-none placeholder:text-clay-ink/40 focus:bg-white',
                focusRing,
              )}
            />
            <p className="mt-2 text-[0.65rem] font-bold leading-snug text-clay-muted">
              {t('inbox.customer.notesHint')}
            </p>
            <ClayButton
              variant="secondary"
              size="sm"
              className="mt-3"
              loading={savingNotes}
              onClick={() => onSaveNotes?.(notes)}
            >
              {t('common.save')}
            </ClayButton>
          </div>
        </section>

        <section className="border-2 border-clay-ink bg-white shadow-clay-icon">
          <div className="flex items-center gap-2 border-b-2 border-clay-ink bg-clay-sunken/50 px-3 py-2">
            <Package className="h-3.5 w-3.5 text-clay-ink" strokeWidth={2} />
            <SectionLabel className="mb-0">{t('inbox.customer.orders')}</SectionLabel>
            {orders.length > 0 ? (
              <span className="ms-auto border-2 border-clay-ink bg-white px-1.5 py-0.5 text-[0.6rem] font-black tabular-nums text-clay-ink">
                {orders.length}
              </span>
            ) : null}
          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <span className="flex h-10 w-10 items-center justify-center border-2 border-clay-ink bg-clay-secondary shadow-clay-icon">
                <Package className="h-5 w-5 text-clay-ink" strokeWidth={2} />
              </span>
              <p className="text-xs font-bold text-clay-muted">{t('inbox.customer.noOrders')}</p>
              {onCreateOrder ? (
                <button
                  type="button"
                  onClick={onCreateOrder}
                  className={cn(
                    'mt-1 text-xs font-black text-clay-accent-strong underline-offset-2 hover:underline',
                    focusRing,
                  )}
                >
                  {t('orders.createOrder')}
                </button>
              ) : null}
            </div>
          ) : (
            <ul className="divide-y-2 divide-clay-ink">
              {orders.map((order) => (
                <li key={order.id} className="px-3 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-clay-ink">{order.label}</p>
                    <span
                      className={cn(
                        'shrink-0 border-2 border-clay-ink px-1.5 py-0.5 text-[0.6rem] font-bold',
                        ORDER_STATUS_CHIP[order.status] ?? 'bg-clay-sunken text-clay-muted',
                      )}
                    >
                      {t(`inbox.orderStatus.${order.status}`)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-clay-muted">
                    <span className="text-clay-accent-strong">
                      {order.total} {t('inbox.currency')}
                    </span>
                    {' · '}
                    {formatMessageTime(order.createdAt, i18n.language)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
