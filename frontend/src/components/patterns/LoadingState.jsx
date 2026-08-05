import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'
import { Spinner } from '../ui/Spinner'

export function LoadingState({ label, className }) {
  const { t } = useTranslation()
  return (
    <div
      className={cn('flex flex-1 flex-col items-center justify-center gap-3 p-6 text-clay-muted', className)}
      role="status"
    >
      <Spinner size={28} className="text-clay-accent" />
      <p className="text-sm">{label || t('common.loading')}</p>
    </div>
  )
}
