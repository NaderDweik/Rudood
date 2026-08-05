import { callApiUsingFunction, refreshSession as refreshAccessSession } from './fetchFunction'
import { clearAccessToken, setAccessToken } from '../auth/authSession'

function withoutEmptyValues(values) {
  if (!values) return undefined

  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== '' && value !== undefined),
  )
}

function createRequest({ method }) {
  return function request({ path, headers, json, body, query }) {
    let qs = ''
    const params = []
    const cleanJson = withoutEmptyValues(json)
    const cleanQuery = withoutEmptyValues(query)

    if (cleanQuery) {
      for (const queryParam in cleanQuery) {
        params.push(
          `${encodeURIComponent(queryParam)}=${encodeURIComponent(cleanQuery[queryParam])}`,
        )
      }
      qs = params.length ? `?${params.join('&')}` : ''
    }

    return callApiUsingFunction({
      callUrl: `${path}${qs}`,
      method,
      headers,
      json: cleanJson,
      body,
    })
  }
}

/**
 * Shared HTTP methods. Add every future backend endpoint to this file and
 * implement it with `api.v1.get/post/put/patch/delete`.
 */
export const api = {
  v1: {
    get: createRequest({ method: 'get' }),
    post: createRequest({ method: 'post' }),
    put: createRequest({ method: 'put' }),
    patch: createRequest({ method: 'patch' }),
    delete: createRequest({ method: 'delete' }),
  },
}

// Auth -----------------------------------------------------------------------

function toMerchant(user) {
  return { id: user.id, email: user.email, shopName: user.name || '' }
}

function acceptSession({ user, accessToken }) {
  setAccessToken(accessToken)
  return toMerchant(user)
}

export async function signup({ shopName, email, password }) {
  const { data } = await api.v1.post({
    path: '/auth/signup',
    json: { email, password, name: shopName },
  })

  return acceptSession(data)
}

export async function login({ email, password }) {
  const { data } = await api.v1.post({
    path: '/auth/login',
    json: { email, password },
  })

  return acceptSession(data)
}

export async function fetchCurrentUser() {
  const { data } = await api.v1.get({ path: '/auth/me' })
  return toMerchant(data.user)
}

let restorePromise = null

export function refreshSession() {
  return refreshAccessSession()
}

export function restoreSession() {
  // React StrictMode mounts effects twice in development. Reuse the request so
  // refresh-token rotation only happens once during initial session recovery.
  if (!restorePromise) {
    restorePromise = refreshSession().then(({ user }) => toMerchant(user))
  }

  return restorePromise
}

export async function logout() {
  try {
    await api.v1.post({ path: '/auth/logout' })
  } finally {
    clearAccessToken()
  }
}
