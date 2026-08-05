import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Lock, LockOpen } from 'lucide-react'
import { ClayInput } from '../../../components/ui/ClayInput'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'

/** Brutal password field — lock icon toggles visibility. */
export function AuthPasswordInput({ label, labelEnd, error, registerProps, ...props }) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <ClayInput
      brutal
      label={label}
      labelEnd={labelEnd}
      type={visible ? 'text' : 'password'}
      placeholder="••••••••"
      error={error}
      endIcon={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className={cn(
            '-me-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center text-clay-ink hover:bg-clay-sunken',
            focusRing,
          )}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          aria-pressed={visible}
        >
          {visible ? (
            <LockOpen className="h-5 w-5" strokeWidth={2.25} aria-hidden />
          ) : (
            <Lock className="h-5 w-5" strokeWidth={2.25} aria-hidden />
          )}
        </button>
      }
      {...registerProps}
      {...props}
    />
  )
}
