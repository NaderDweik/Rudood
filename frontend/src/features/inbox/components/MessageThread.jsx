import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Sparkles,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { EmptyState } from '../../../components/patterns/EmptyState'
import { ChannelIcon } from './ChannelIcon'
import { MessageBubble } from './MessageBubble'
import { ThreadComposer } from './ThreadComposer'
import { HandoffBanner } from './HandoffBanner'
import { TrainingModeDraft } from './TrainingModeDraft'
import { VipSummaryCard } from './VipSummaryCard'
import { formatMessageDay } from '../utils/format'

function dayKey(iso) {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

/**
 * Stitch thread — yellow avatar, VIP card, date pills, dot-grid chat.
 */
export function MessageThread({
  conversation,
  onSend,
  sending,
  onApproveDraft,
  onRejectDraft,
  draftBusy,
  customerDrawerOpen,
  onToggleCustomerDrawer,
}) {
  const { t, i18n } = useTranslation()
  const [takeover, setTakeover] = useState(false)

  if (!conversation) {
    return (
      <EmptyState
        icon={<MessageSquare className="h-7 w-7" strokeWidth={1.5} />}
        title={t('inbox.selectConversation')}
        description={t('inbox.selectConversationBody')}
      />
    )
  }

  const { customer, channel, messages, handoffReason, pendingAiDraft, trainingMode, tags = [] } =
    conversation

  const showTrainingDraft = trainingMode && pendingAiDraft
  const composerDisabled =
    (conversation.status === 'ai_handling' && !takeover) || Boolean(showTrainingDraft)
  const isVip = tags.includes('vip')

  let lastDay = null
  const timeline = []
  for (const msg of messages) {
    const key = dayKey(msg.sentAt)
    if (key !== lastDay) {
      lastDay = key
      const day = formatMessageDay(msg.sentAt, i18n.language)
      const label =
        day.kind === 'date' ? day.label : t(`inbox.day.${day.kind}`)
      timeline.push({ type: 'day', id: `day-${key}`, label })
    }
    timeline.push({ type: 'message', id: msg.id, message: msg })
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <header className="flex shrink-0 items-center gap-3 border-b-2 border-clay-ink px-4 py-3 sm:px-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-clay-ink bg-clay-secondary font-display text-lg font-black text-clay-ink shadow-clay-icon">
          {customer.name?.charAt(0) ?? '?'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-display text-lg font-black text-clay-ink">
              {customer.name}
            </h3>
            <ChannelIcon channel={channel} />
            {trainingMode && (
              <span className="inline-flex items-center gap-1 border-2 border-clay-ink bg-info-soft px-2 py-0.5 text-[0.65rem] font-bold text-clay-ink">
                <Sparkles className="h-3 w-3" />
                {t('inbox.training.badge')}
              </span>
            )}
          </div>
          <p className="text-xs font-bold text-success">{t('inbox.onlineNow')}</p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-bold text-clay-muted sm:inline">
              {t('inbox.takeover')}
            </span>
            <ClayToggle
              checked={takeover}
              onCheckedChange={setTakeover}
              aria-label={t('inbox.takeover')}
            />
          </div>
          <button
            type="button"
            onClick={onToggleCustomerDrawer}
            className={cn(
              'border-2 border-clay-ink p-2 transition',
              customerDrawerOpen
                ? 'bg-clay-accent text-white shadow-clay-icon'
                : 'bg-white text-clay-ink hover:bg-clay-sunken',
              focusRing,
            )}
            aria-label={t('inbox.customer.toggle')}
            aria-pressed={customerDrawerOpen}
          >
            {customerDrawerOpen ? (
              <PanelRightClose className="h-5 w-5" />
            ) : (
              <PanelRightOpen className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      <HandoffBanner
        reason={
          handoffReason ||
          (conversation.status === 'needs_you' && !handoffReason
            ? t('inbox.handoffDefault')
            : null)
        }
        className="border-b-2 border-clay-ink"
      />

      <div
        className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--color-clay-sunken, #f3f0ea)',
          backgroundImage:
            'radial-gradient(circle, color-mix(in srgb, var(--color-clay-ink) 12%, transparent) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        {isVip ? (
          <div className="mb-1">
            <VipSummaryCard customer={customer} />
          </div>
        ) : null}

        {timeline.map((item) =>
          item.type === 'day' ? (
            <div key={item.id} className="flex justify-center py-1">
              <span className="border-2 border-clay-ink bg-white px-3 py-1 text-[0.65rem] font-bold text-clay-ink shadow-clay-icon">
                {item.label}
              </span>
            </div>
          ) : (
            <MessageBubble key={item.id} message={item.message} />
          ),
        )}
      </div>

      {showTrainingDraft && (
        <TrainingModeDraft
          key={pendingAiDraft.id}
          draft={pendingAiDraft}
          onApprove={onApproveDraft}
          onReject={onRejectDraft}
          busy={draftBusy}
        />
      )}

      <ThreadComposer onSend={onSend} sending={sending} disabled={composerDisabled} />
    </div>
  )
}
