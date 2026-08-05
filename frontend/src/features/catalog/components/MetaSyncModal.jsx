import { useTranslation } from 'react-i18next'
import { Radio } from 'lucide-react'
import { ClayModal } from '../../../components/ui/ClayModal'
import { ClayButton } from '../../../components/ui/ClayButton'

/** Placeholder for future WhatsApp / Meta catalog sync. */
export function MetaSyncModal({ open, onOpenChange }) {
  const { t } = useTranslation()

  return (
    <ClayModal
      open={open}
      onOpenChange={onOpenChange}
      title={t('catalog.metaSync.title')}
      description={t('catalog.metaSync.subtitle')}
      size="sm"
      footer={
        <ClayButton variant="primary" onClick={() => onOpenChange(false)}>
          {t('common.close')}
        </ClayButton>
      }
    >
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <div className="surface-icon flex h-12 w-12 items-center justify-center rounded-clay-lg text-clay-accent">
          <Radio className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <p className="text-sm leading-relaxed text-clay-muted">{t('catalog.metaSync.body')}</p>
      </div>
    </ClayModal>
  )
}
