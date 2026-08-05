import { Check, Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../i18n/useLanguage'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'
import { ClayDropdown } from '../ui/ClayDropdown'

export function LanguageToggle() {
  const { t } = useTranslation()
  const { lang, languages, setLang } = useLanguage()

  return (
    <ClayDropdown
      trigger={
        <button
          type="button"
          aria-label={t('common.language')}
          className={cn(
            'flex h-12 w-12 items-center justify-center border-2 border-clay-ink bg-white text-clay-ink shadow-clay-icon transition',
            'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
            'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
            focusRing,
          )}
        >
          <Languages className="h-5 w-5" strokeWidth={1.75} />
        </button>
      }
    >
      {languages.map((l) => (
        <ClayDropdown.Item
          key={l.code}
          onSelect={() => setLang(l.code)}
          icon={
            lang === l.code ? (
              <Check className="h-4 w-4 text-clay-accent-strong" />
            ) : (
              <span className="inline-block h-4 w-4" />
            )
          }
        >
          {l.label}
        </ClayDropdown.Item>
      ))}
    </ClayDropdown>
  )
}
