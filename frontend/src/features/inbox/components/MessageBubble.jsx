import { useTranslation } from 'react-i18next'
import { Image as ImageIcon, Mic, Play } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { formatMessageTime } from '../utils/format'
import { InboxProductCard } from './InboxProductCard'

function VoiceNotePlayer({ durationSec, transcript, onMerchant }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center border-2 border-clay-ink',
          onMerchant ? 'bg-white/20 text-white' : 'bg-clay-accent text-white',
        )}
        aria-label={t('inbox.voice.play')}
      >
        <Play className="h-4 w-4" fill="currentColor" />
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex h-6 items-end gap-0.5">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className={cn('w-1 rounded-full', onMerchant ? 'bg-white/80' : 'bg-clay-accent/70')}
              style={{ height: `${8 + (i % 5) * 4}px` }}
            />
          ))}
        </div>
        <p className={cn('mt-1 text-[0.65rem]', onMerchant ? 'text-white/80' : 'text-clay-muted')}>
          {durationSec}s · {t('inbox.voice.transcript')}: {transcript}
        </p>
      </div>
      <Mic className={cn('h-4 w-4 shrink-0', onMerchant ? 'text-white/70' : 'text-clay-subtle')} />
    </div>
  )
}

function ImageMessage({ src, alt }) {
  return (
    <div className="overflow-hidden border-2 border-clay-ink">
      <img src={src} alt={alt} className="max-h-48 w-full object-cover" loading="lazy" />
    </div>
  )
}

/** Stitch bubbles — customer white+ink; merchant pink; AI soft ink. */
export function MessageBubble({ message }) {
  const { t, i18n } = useTranslation()
  const isCustomer = message.sender === 'customer'
  const isAi = message.sender === 'ai'
  const isMerchant = message.sender === 'merchant'
  const onMerchant = isMerchant || isAi

  return (
    <div className={cn('flex', isCustomer ? 'justify-start' : 'justify-end')}>
      <div
        className={cn(
          'max-w-[min(85%,28rem)] border-2 border-clay-ink px-4 py-2.5 text-sm leading-relaxed shadow-clay-icon',
          isCustomer && 'bg-white text-clay-ink',
          isMerchant && 'bg-clay-accent text-white',
          isAi && 'bg-clay-ink text-white',
        )}
      >
        {isAi && (
          <p className="mb-1 text-[0.65rem] font-bold uppercase tracking-wide text-clay-secondary">
            {t('inbox.rudood')}
            {message.meta?.source && (
              <span className="font-normal normal-case text-white/70">
                {' '}
                · {t(`inbox.aiSource.${message.meta.source}`, { defaultValue: message.meta.source })}
              </span>
            )}
          </p>
        )}
        {isMerchant && (
          <p className="mb-1 text-[0.65rem] font-bold text-white/80">{t('inbox.you')}</p>
        )}

        {message.type === 'image' && message.imageUrl && (
          <div className="mb-2">
            <ImageMessage src={message.imageUrl} alt={message.body} />
            {message.body && (
              <p
                className={cn(
                  'mt-1.5 flex items-center gap-1 text-xs',
                  onMerchant ? 'text-white/80' : 'text-clay-muted',
                )}
              >
                <ImageIcon className="h-3 w-3" />
                {message.body}
              </p>
            )}
          </div>
        )}

        {message.type === 'voice' && (
          <VoiceNotePlayer
            durationSec={message.durationSec ?? 0}
            transcript={message.body}
            onMerchant={onMerchant}
          />
        )}

        {message.type === 'product' && message.product && (
          <div className="mb-1">
            <InboxProductCard
              product={message.product}
              caption={message.product.caption || message.body}
            />
          </div>
        )}

        {(!message.type || message.type === 'text') && (
          <p className="whitespace-pre-wrap">{message.body}</p>
        )}

        <p
          className={cn(
            'mt-1 text-end text-[0.6rem] font-medium',
            onMerchant ? 'text-white/60' : 'text-clay-subtle',
          )}
        >
          {formatMessageTime(message.sentAt, i18n.language)}
        </p>
      </div>
    </div>
  )
}
