let accessToken = null
const expirationListeners = new Set()
const LEGACY_STORAGE_KEYS = ['rudood_token', 'rudood_refresh_token', 'rudood_merchant']

export function removeLegacyStoredSession() {
  // One-time migration cleanup. The current auth flow never writes credentials
  // to Web Storage; this only removes values created by the previous version.
  LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key))
}

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token) {
  accessToken = token
}

export function clearAccessToken() {
  accessToken = null
}

export function subscribeToSessionExpiration(listener) {
  expirationListeners.add(listener)
  return () => expirationListeners.delete(listener)
}

export function expireSession() {
  clearAccessToken()
  expirationListeners.forEach((listener) => listener())
}
