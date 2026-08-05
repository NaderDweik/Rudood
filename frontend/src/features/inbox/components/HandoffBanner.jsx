import { AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'

export function HandoffBanner({ reason, className }) {
  const { t } = useTranslation()
  if (!reason) return null

  return (
    <div
      className={cn(
        'sticky top-0 z-10 flex shrink-0 items-start gap-3 border-b border-danger/25 bg-danger-soft px-5 py-3 text-sm text-danger',
        className,
      )}
      role="alert"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
      <div>
        <p className="font-semibold">{t('inbox.handoffAlert')}</p>
        <p className="mt-0.5 leading-relaxed opacity-90">{reason}</p>
      </div>
    </div>
  )
}
