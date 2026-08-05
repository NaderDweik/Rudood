import { AlertTriangle, RotateCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'
import { ClayButton } from '../ui/ClayButton'

export function ErrorState({ title, description, onRetry, className }) {
  const { t } = useTranslation()
  return (
    <div className={cn('flex flex-1 items-center justify-center p-6', className)}>
      <div className="surface-inset flex max-w-sm flex-col items-center rounded-clay-2xl px-10 py-12 text-center">
        <div className="surface-icon mb-4 flex h-14 w-14 items-center justify-center rounded-clay-lg text-danger">
          <AlertTriangle className="h-7 w-7" strokeWidth={1.5} />
        </div>
        <p className="font-medium text-clay-ink">{title || t('states.errorTitle')}</p>
        <p className="mt-2 text-sm leading-relaxed text-clay-muted">
          {description || t('states.errorBody')}
        </p>
        {onRetry && (
          <ClayButton
            variant="secondary"
            size="sm"
            className="mt-5"
            onClick={onRetry}
            leftIcon={<RotateCw className="h-4 w-4" />}
          >
            {t('common.retry')}
          </ClayButton>
        )}
      </div>
    </div>
  )
}
