import { useTranslation } from 'react-i18next'
import { dirForLang, LANGUAGES } from './index'

/**
 * One hook for everything direction/language aware.
 * Prefer logical CSS properties (ms-/me-, ps-/pe-, text-start) over this,
 * but use `isRtl` for the rare cases logical props can't express (e.g.
 * flipping a directional icon).
 */
export function useLanguage() {
  const { i18n } = useTranslation()
  const lang = i18n.resolvedLanguage || i18n.language
  const dir = dirForLang(lang)

  return {
    lang,
    dir,
    isRtl: dir === 'rtl',
    languages: LANGUAGES,
    setLang: (code) => i18n.changeLanguage(code),
    toggle: () => i18n.changeLanguage(lang === 'ar' ? 'en' : 'ar'),
  }
}
