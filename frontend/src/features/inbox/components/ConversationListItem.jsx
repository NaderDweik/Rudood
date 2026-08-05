import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { formatMessageTime } from '../utils/format'

const TAG_LABEL = {
  new_lead: 'inbox.tags.new_lead',
  waiting_payment: 'inbox.tags.waiting_payment',
  complaint: 'inbox.tags.complaint',
  vip: 'inbox.tags.vip',
}

const STATUS_CHIP = {
  needs_you: 'bg-clay-secondary text-clay-ink',
  waiting_payment: 'bg-warning-soft text-clay-ink',
  ai_handling: 'bg-info-soft text-clay-ink',
  resolved: 'bg-success-soft text-clay-ink',
}

/**
 * Stitch conversation row — pink edge when selected, unread dot, tag chips.
 */
export function ConversationListItem({ conversation, selected, onSelect }) {
  const { t, i18n } = useTranslation()
  const { customer, lastMessagePreview, lastMessageAt, unreadCount, status, tags = [] } =
    conversation
  const primaryTag = tags[0]

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'relative w-full border-b-2 border-clay-ink px-4 py-4 text-start transition',
        selected ? 'bg-clay-secondary/10' : 'bg-transparent hover:bg-white',
        focusRing,
      )}
    >
      {selected ? (
        <span className="absolute inset-y-0 start-0 w-1.5 bg-clay-accent" aria-hidden />
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-lg font-bold text-clay-ink">{customer.name}</h3>
          {unreadCount > 0 ? (
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-clay-accent" aria-hidden />
          ) : null}
        </div>
        <span className="shrink-0 text-xs font-bold text-clay-muted">
          {formatMessageTime(lastMessageAt, i18n.language)}
        </span>
      </div>

      <p className="mt-1 truncate text-sm text-clay-muted">{lastMessagePreview}</p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {primaryTag ? (
          <span className="border-2 border-clay-ink bg-white px-2 py-0.5 text-[10px] font-bold text-clay-ink">
            {t(TAG_LABEL[primaryTag] ?? primaryTag)}
          </span>
        ) : (
          <span
            className={cn(
              'border-2 border-clay-ink px-2 py-0.5 text-[10px] font-bold',
              STATUS_CHIP[status] ?? 'bg-white text-clay-ink',
            )}
          >
            {t(`inbox.status.${status}`)}
          </span>
        )}
      </div>
    </button>
  )
}
