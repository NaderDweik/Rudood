import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil, Sparkles, X } from 'lucide-react'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { ProductCardPicker } from './ProductCardPicker'
import { InboxProductCard } from './InboxProductCard'

export function TrainingModeDraft({ draft, onApprove, onReject, busy }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(false)
  const [editedBody, setEditedBody] = useState(draft.body)
  const [attachedProduct, setAttachedProduct] = useState(draft.product ?? null)

  useEffect(() => {
    setEditedBody(draft.body)
    setAttachedProduct(draft.product ?? null)
    setEditing(false)
  }, [draft])

  if (!draft) return null

  const handleApprove = () => {
    onApprove(editing ? editedBody : editedBody || draft.body, {
      product: attachedProduct,
    })
    setEditing(false)
  }

  const attachProduct = (card) => {
    setAttachedProduct(card)
    setEditedBody(card.caption)
    setEditing(true)
  }

  return (
    <div className="shrink-0 border-t border-info/20 bg-info-soft/60 px-5 py-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-info">
          <Sparkles className="h-4 w-4" strokeWidth={1.75} />
          <p className="text-xs font-semibold uppercase tracking-wide">{t('inbox.training.title')}</p>
        </div>
        <ProductCardPicker
          onSelect={attachProduct}
          disabled={busy}
          labelKey="inbox.training.attachProduct"
        />
      </div>

      {attachedProduct && (
        <div className="relative mb-3">
          <InboxProductCard product={attachedProduct} />
          <button
            type="button"
            onClick={() => setAttachedProduct(null)}
            className="absolute end-2 top-2 rounded-full bg-white/80 p-1 text-clay-muted hover:text-danger"
            aria-label={t('inbox.productCard.remove')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {editing ? (
        <ClayTextarea
          value={editedBody}
          onChange={(e) => setEditedBody(e.target.value)}
          rows={3}
          containerClassName="mb-3"
        />
      ) : (
        <p className="mb-3 rounded-clay-md bg-white/40 px-4 py-3 text-sm leading-relaxed text-clay-ink">
          {editedBody || draft.body}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <ClayButton
          variant="primary"
          size="sm"
          loading={busy}
          onClick={handleApprove}
        >
          {t('inbox.training.approve')}
        </ClayButton>
        <ClayButton
          variant="secondary"
          size="sm"
          disabled={busy}
          leftIcon={<Pencil className="h-3.5 w-3.5" />}
          onClick={() => {
            if (editing) {
              setEditing(false)
              setEditedBody(draft.body)
            } else {
              setEditing(true)
            }
          }}
        >
          {editing ? t('common.cancel') : t('inbox.training.edit')}
        </ClayButton>
        <ClayButton
          variant="ghost"
          size="sm"
          disabled={busy}
          leftIcon={<X className="h-3.5 w-3.5" />}
          onClick={onReject}
        >
          {t('inbox.training.reject')}
        </ClayButton>
      </div>
    </div>
  )
}
