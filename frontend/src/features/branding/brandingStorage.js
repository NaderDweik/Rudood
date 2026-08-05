const STORAGE_KEY = 'rudood.branding'

/* Loud, Gumroad-energy pop pairs — the whole point of white-label is a shop
   picks its own pair, so these defaults lean bold rather than safe-beige. */
export const DEFAULT_BRAND = {
  primary: '#ff5c8a',
  secondary: '#ffd166',
}

export const BRAND_PRESETS = [
  { id: 'rudood', labelKey: 'rudood', primary: '#ff5c8a', secondary: '#ffd166' },
  { id: 'souk', labelKey: 'souk', primary: '#ff7a3d', secondary: '#3a4cb8' },
  { id: 'rose', labelKey: 'rose', primary: '#e94fa1', secondary: '#3ddc97' },
  { id: 'olive', labelKey: 'olive', primary: '#8bd450', secondary: '#ff6b57' },
]

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function getBrand() {
  const stored = readStore()
  return { ...DEFAULT_BRAND, ...stored }
}

export function saveBrand(brand) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(brand))
}

export function clearBrand() {
  localStorage.removeItem(STORAGE_KEY)
}

/** Push a brand's colors onto the CSS custom properties every clay-* utility reads from. */
export function applyBrand(brand) {
  const root = document.documentElement.style
  root.setProperty('--color-clay-accent', brand.primary)
  root.setProperty('--color-clay-accent-strong', `color-mix(in srgb, ${brand.primary} 78%, black)`)
  root.setProperty('--color-clay-accent-soft', `color-mix(in srgb, ${brand.primary} 30%, white)`)
  root.setProperty('--color-clay-secondary', brand.secondary)
  root.setProperty(
    '--color-clay-secondary-strong',
    `color-mix(in srgb, ${brand.secondary} 78%, black)`,
  )
  root.setProperty('--color-clay-secondary-soft', `color-mix(in srgb, ${brand.secondary} 28%, white)`)
}
