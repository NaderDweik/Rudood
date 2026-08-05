import { useTranslation } from 'react-i18next'
import { ClayBadge } from '../../../components/ui/ClayBadge'
import { FilterChip } from '../../../components/patterns/FilterChip'
import { FilterMenu } from '../../../components/patterns/FilterMenu'
import { CHANNEL_FILTERS, INBOX_FILTERS } from '../constants'

export function statusBadgeVariant(status) {
  switch (status) {
    case 'needs_you':
      return 'danger'
    case 'waiting_payment':
      return 'warning'
    case 'ai_handling':
      return 'info'
    default:
      return 'neutral'
  }
}

export function ConversationStatusBadge({ status }) {
  const { t } = useTranslation()
  const key = `inbox.status.${status}`
  return <ClayBadge variant={statusBadgeVariant(status)} dot>{t(key)}</ClayBadge>
}

export function ConversationFilters({
  statusFilter,
  onStatusFilterChange,
  channelFilter,
  onChannelFilterChange,
}) {
  const { t } = useTranslation()

  const statusTabs = [
    { value: INBOX_FILTERS.ALL, label: t('inbox.filters.all') },
    { value: INBOX_FILTERS.NEEDS_YOU, label: t('inbox.filters.needsYou') },
    { value: INBOX_FILTERS.AI_HANDLING, label: t('inbox.filters.aiHandling') },
    { value: INBOX_FILTERS.UNREAD, label: t('inbox.filters.unread') },
  ]

  const channelTabs = [
    { value: CHANNEL_FILTERS.ALL, label: t('inbox.channels.all') },
    { value: CHANNEL_FILTERS.INSTAGRAM, label: t('inbox.channels.instagram') },
    { value: CHANNEL_FILTERS.WHATSAPP, label: t('inbox.channels.whatsapp') },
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
        label={t('inbox.channels.label')}
        value={channelFilter}
        options={channelTabs}
        onChange={onChannelFilterChange}
      />
    </div>
  )
}
