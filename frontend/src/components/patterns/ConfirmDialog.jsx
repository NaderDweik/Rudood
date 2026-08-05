import { useTranslation } from 'react-i18next'
import { ClayModal } from '../ui/ClayModal'
import { ClayButton } from '../ui/ClayButton'

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  loading = false,
  variant = 'primary',
}) {
  const { t } = useTranslation()
  return (
    <ClayModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size="sm"
      showClose={false}
      footer={
        <>
          <ClayButton variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
            {cancelLabel || t('common.cancel')}
          </ClayButton>
          <ClayButton variant={variant} loading={loading} onClick={onConfirm}>
            {confirmLabel || t('common.confirm')}
          </ClayButton>
        </>
      }
    />
  )
}
