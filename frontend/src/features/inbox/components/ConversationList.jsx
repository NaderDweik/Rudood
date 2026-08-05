import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ClaySkeleton } from '../../../components/ui/ClaySkeleton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { CHANNEL_FILTERS, INBOX_FILTERS } from '../constants'
import { ConversationListItem } from './ConversationListItem'

function FilterPill({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'min-h-11 shrink-0 border-2 border-clay-ink px-3 py-1.5 text-xs font-bold transition sm:text-sm lg:min-h-0',
        active
          ? 'bg-clay-accent text-white shadow-clay-icon'
          : 'bg-white text-clay-ink hover:bg-clay-secondary/20',
        focusRing,
      )}
    >
      {children}
    </button>
  )
}

/**
 * Stitch inbox list — title, search, All/Unread/Important pills, brutal rows.
 */
export function ConversationList({
  conversations,
  allConversations = [],
  selectedId,
  onSelect,
  statusFilter,
  onStatusFilterChange,
  channelFilter,
  onChannelFilterChange,
  search,
  onSearchChange,
  loading,
}) {
  const { t } = useTranslation()
  const pool = allConversations.length ? allConversations : conversations
  const totalCount = pool.length
  const unreadCount = pool.filter((c) => c.unreadCount > 0).length

  const channelTabs = [
    { value: CHANNEL_FILTERS.ALL, label: t('inbox.channels.all') },
    { value: CHANNEL_FILTERS.INSTAGRAM, label: t('inbox.channels.instagram') },
    { value: CHANNEL_FILTERS.WHATSAPP, label: t('inbox.channels.whatsapp') },
  ]

  const moreStatus = [
    { value: INBOX_FILTERS.NEEDS_YOU, label: t('inbox.filters.needsYou') },
    { value: INBOX_FILTERS.AI_HANDLING, label: t('inbox.filters.aiHandling') },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-clay-sunken/40">
      <div className="sticky top-0 z-10 shrink-0 border-b-2 border-clay-ink bg-white p-4">
        <h2 className="mb-4 font-display text-2xl font-black text-clay-ink">
          {t('inbox.title')}
        </h2>

        <div className="relative mb-4">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-clay-muted"
            strokeWidth={1.75}
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('inbox.searchPlaceholder')}
            aria-label={t('inbox.searchPlaceholder')}
            className={cn(
              'h-12 w-full border-2 border-clay-ink bg-white pe-3 ps-11 text-sm font-medium text-clay-ink',
              'placeholder:text-clay-ink/45 focus:shadow-[_-4px_4px_0_0_var(--color-clay-secondary)] focus:outline-none',
            )}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterPill
            active={statusFilter === INBOX_FILTERS.ALL}
            onClick={() => onStatusFilterChange(INBOX_FILTERS.ALL)}
          >
            {t('inbox.filters.allCount', { count: totalCount })}
          </FilterPill>
          <FilterPill
            active={statusFilter === INBOX_FILTERS.UNREAD}
            onClick={() => onStatusFilterChange(INBOX_FILTERS.UNREAD)}
          >
            {t('inbox.filters.unreadCount', { count: unreadCount })}
          </FilterPill>
          <FilterPill
            active={statusFilter === INBOX_FILTERS.IMPORTANT}
            onClick={() => onStatusFilterChange(INBOX_FILTERS.IMPORTANT)}
          >
            {t('inbox.filters.important')}
          </FilterPill>
          <ClayDropdown
            align="end"
            trigger={
              <button
                type="button"
                className={cn(
                  'min-h-11 border-2 border-clay-ink bg-white px-2.5 py-1.5 text-xs font-bold shadow-clay-icon lg:min-h-0',
                  focusRing,
                )}
              >
                ···
              </button>
            }
          >
            <ClayDropdown.Label>{t('inbox.filters.statusLabel')}</ClayDropdown.Label>
            {moreStatus.map((opt) => (
              <ClayDropdown.Item
                key={opt.value}
                onSelect={() => onStatusFilterChange(opt.value)}
              >
                {opt.label}
              </ClayDropdown.Item>
            ))}
            <ClayDropdown.Separator />
            <ClayDropdown.Label>{t('inbox.channels.label')}</ClayDropdown.Label>
            {channelTabs.map((opt) => (
              <ClayDropdown.Item
                key={opt.value}
                onSelect={() => onChannelFilterChange(opt.value)}
              >
                {opt.label}
              </ClayDropdown.Item>
            ))}
          </ClayDropdown>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col gap-0">
            {Array.from({ length: 6 }).map((_, i) => (
              <ClaySkeleton key={i} className="h-24 border-b-2 border-clay-ink" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <p className="p-6 text-center text-sm font-bold text-clay-muted">
            {t('inbox.noResults')}
          </p>
        ) : (
          conversations.map((conv) => (
            <ConversationListItem
              key={conv.id}
              conversation={conv}
              selected={conv.id === selectedId}
              onSelect={() => onSelect(conv.id)}
            />
          ))
        )}
      </div>
    </div>
  )
}
