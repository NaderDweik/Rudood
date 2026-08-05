import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from './locales/ar'
import en from './locales/en'

/** Languages Rudood ships with. Arabic is the default — this is the moat. */
export const LANGUAGES = [
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'en', label: 'English', dir: 'ltr' },
]

const RTL_LANGS = new Set(['ar'])
const STORAGE_KEY = 'rudood_lang'
const DEFAULT_LANG = 'ar'

export function dirForLang(lng) {
  return RTL_LANGS.has(lng) ? 'rtl' : 'ltr'
}

const saved =
  (typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY)) || DEFAULT_LANG

i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: saved,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

/** Keep <html dir/lang> in sync with the active language. */
function applyDocumentDirection(lng) {
  const el = document.documentElement
  el.setAttribute('dir', dirForLang(lng))
  el.setAttribute('lang', lng)
}

applyDocumentDirection(saved)

i18n.on('languageChanged', (lng) => {
  try {
    localStorage.setItem(STORAGE_KEY, lng)
  } catch {
    /* storage may be unavailable (private mode) — direction still applies */
  }
  applyDocumentDirection(lng)
})

export default i18n
