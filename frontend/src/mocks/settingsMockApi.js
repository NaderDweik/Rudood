import { seedSettings } from './data/settings.js'
import { delay } from './delay.js'

let store = structuredClone(seedSettings)

export function resetSettingsMockStore() {
  store = structuredClone(seedSettings)
}

export async function fetchSettings({ signal } = {}) {
  await delay(280)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  return structuredClone(store)
}

export async function updateSettingsSection(section, patch) {
  await delay(350)
  if (!store[section]) throw new Error(`Unknown settings section: ${section}`)
  store[section] =
    typeof patch === 'object' && !Array.isArray(patch)
      ? { ...store[section], ...patch }
      : patch
  return structuredClone(store)
}

export function peekSettingsStore() {
  return store
}
