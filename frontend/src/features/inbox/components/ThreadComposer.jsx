import { useTranslation } from 'react-i18next'
import { CreditCard, Link2, Package, Paperclip, Send, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { QuickReplyPicker } from './QuickReplyPicker'
import { ProductCardPicker } from './ProductCardPicker'
import { InboxProductCard } from './InboxProductCard'

function QuickChip({ children, disabled, className, ...props }) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        'inline-flex items-center gap-1.5 border-2 border-clay-ink bg-white px-3 py-1.5 text-xs font-bold text-clay-ink',
        'shadow-clay-icon transition hover:bg-clay-secondary/30 disabled:opacity-50',
        focusRing,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/** Stitch composer — ink border field, pink send, attach + quick actions. */
export function ThreadComposer({ onSend, sending, disabled }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [attachedProduct, setAttachedProduct] = useState(null)

  const canSend = Boolean(text.trim() || attachedProduct)
  const busy = disabled || sending

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canSend || busy) return
    await onSend(text, attachedProduct ? { product: attachedProduct } : {})
    setText('')
    setAttachedProduct(null)
  }

  const insertQuickReply = (reply) => {
    setText((prev) => (prev ? `${prev}\n${reply}` : reply))
  }

  const attachProduct = (card) => {
    setAttachedProduct(card)
    if (!text.trim()) setText(card.caption)
  }

  const insertTemplate = (key) => {
    const snippet = t(`inbox.quickActions.templates.${key}`)
    setText((prev) => (prev ? `${prev}\n${snippet}` : snippet))
  }

  return (
    <div className="shrink-0 border-t-2 border-clay-ink bg-white">
      <div className="flex flex-wrap gap-2 px-4 pb-2 pt-3">
        <QuickChip disabled={busy} onClick={() => insertTemplate('paymentLink')}>
          <CreditCard className="h-3.5 w-3.5" strokeWidth={2} />
          {t('inbox.quickActions.paymentLink')}
        </QuickChip>
        <QuickChip disabled={busy} onClick={() => insertTemplate('review')}>
          <Link2 className="h-3.5 w-3.5" strokeWidth={2} />
          {t('inbox.quickActions.review')}
        </QuickChip>
        <ProductCardPicker
          onSelect={attachProduct}
          disabled={busy}
          labelKey="inbox.quickActions.shareProduct"
          trigger={
            <QuickChip disabled={busy}>
              <Package className="h-3.5 w-3.5" strokeWidth={2} />
              {t('inbox.quickActions.shareProduct')}
            </QuickChip>
          }
        />
      </div>

      <form onSubmit={handleSubmit} className="px-4 pb-4">
        {disabled && (
          <p className="mb-2 text-center text-xs font-bold text-clay-muted">
            {t('inbox.composerDisabled')}
          </p>
        )}

        {attachedProduct && (
          <div className="relative mb-2">
            <InboxProductCard product={attachedProduct} />
            <button
              type="button"
              onClick={() => setAttachedProduct(null)}
              className="absolute end-2 top-2 border-2 border-clay-ink bg-white p-1 text-clay-muted hover:text-danger"
              aria-label={t('inbox.productCard.remove')}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <div className="flex shrink-0 items-center gap-1 pb-1">
            <ProductCardPicker onSelect={attachProduct} disabled={busy} />
            <QuickReplyPicker onSelect={insertQuickReply} disabled={busy} />
            <button
              type="button"
              disabled={busy}
              className={cn(
                'flex h-10 w-10 items-center justify-center border-2 border-clay-ink bg-white text-clay-ink',
                'hover:bg-clay-sunken disabled:opacity-50',
                focusRing,
              )}
              aria-label={t('inbox.attach')}
            >
              <Paperclip className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>

          <div className="min-w-0 flex-1 border-2 border-clay-ink bg-clay-sunken/30">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={busy}
              placeholder={t('inbox.composerPlaceholder')}
              rows={2}
              className="w-full resize-none bg-transparent px-3 py-2.5 text-sm font-medium text-clay-ink outline-none placeholder:text-clay-ink/40 disabled:opacity-60"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
            />
          </div>

          <button
            type="submit"
            disabled={busy || !canSend}
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center border-2 border-clay-ink bg-clay-accent text-white',
              'shadow-clay-icon transition hover:translate-x-px hover:translate-y-px hover:shadow-none',
              'disabled:opacity-50',
              focusRing,
            )}
            aria-label={t('inbox.send')}
          >
            <Send className="h-5 w-5" strokeWidth={2.25} />
          </button>
        </div>
      </form>
    </div>
  )
}
