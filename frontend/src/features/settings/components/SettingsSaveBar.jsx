import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'

/** Stitch save — hot pink fill, ink text, hard shadow. */
export function SettingsSaveBar({ onSave, saving, disabled, className }) {
  const { t } = useTranslation()

  return (
    <div className={cn('flex justify-end border-t-2 border-clay-ink pt-6', className)}>
      <button
        type="button"
        onClick={onSave}
        disabled={disabled || saving}
        className={cn(
          'w-full border-2 border-clay-ink bg-clay-accent px-6 py-3 text-lg font-bold text-clay-ink shadow-clay-sm transition sm:w-auto sm:px-10',
          'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-clay-icon',
          'active:translate-x-1 active:translate-y-1 active:shadow-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
          focusRing,
        )}
      >
        {saving ? t('common.loading') : t('settings.saveChanges')}
      </button>
    </div>
  )
}
