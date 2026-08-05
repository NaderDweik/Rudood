import { useTranslation } from 'react-i18next'
import { Bell, Trash2 } from 'lucide-react'
import { ClayButton } from '../../../components/ui/ClayButton'

export function WaitlistPanel({ waitlist = [], onRemove, removingId }) {
  const { t } = useTranslation()

  if (!waitlist.length) {
    return (
      <p className="text-sm text-clay-muted">{t('catalog.waitlist.empty')}</p>
    )
  }

  return (
    <ul className="space-y-2">
      {waitlist.map((entry) => (
        <li
          key={entry.id}
          className="flex items-center justify-between gap-3 rounded-clay-md border border-clay-border/60 bg-white/20 px-3 py-2.5"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-clay-ink">{entry.customerName}</p>
            <p className="mt-0.5 text-xs text-clay-muted">
              {entry.phone}
              {entry.size ? ` · ${t('catalog.waitlist.size', { size: entry.size })}` : ''}
            </p>
          </div>
          <ClayButton
            size="sm"
            variant="ghost"
            loading={removingId === entry.id}
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => onRemove?.(entry.id)}
            aria-label={t('catalog.waitlist.remove')}
          />
        </li>
      ))}
      <p className="flex items-center gap-1.5 pt-1 text-[0.7rem] text-clay-muted">
        <Bell className="h-3.5 w-3.5" />
        {t('catalog.waitlist.hint')}
      </p>
    </ul>
  )
}
