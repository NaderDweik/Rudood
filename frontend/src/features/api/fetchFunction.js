import axios from 'axios'
import {
  expireSession,
  getAccessToken,
  setAccessToken,
} from '../auth/authSession'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export const Axios = axios.create({
  baseURL,
  withCredentials: true,
})

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

const AUTH_ENDPOINTS = ['/auth/login', '/auth/signup', '/auth/refresh', '/auth/logout']

Axios.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshPromise = null

export function refreshSession() {
  if (refreshPromise) return refreshPromise

  refreshPromise = refreshClient
    .post('/auth/refresh')
    .then(({ data }) => {
      setAccessToken(data.accessToken)
      return data
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

Axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error

    const shouldRetry =
      response?.status === 401 &&
      config &&
      !config._retried &&
      !AUTH_ENDPOINTS.some((path) => config.url?.includes(path))

    if (!shouldRetry) return Promise.reject(error)

    config._retried = true

    try {
      const session = await refreshSession()
      config.headers.Authorization = `Bearer ${session.accessToken}`
      return Axios(config)
    } catch (refreshError) {
      expireSession()
      return Promise.reject(refreshError)
    }
  },
)

export function callApiUsingFunction({
  callUrl,
  method,
  headers,
  json,
  body,
  params,
}) {
  let requestHeaders = headers
  let data = body

  if (json !== undefined) {
    requestHeaders = Object.assign({ 'Content-Type': 'application/json' }, headers)
    data = json
  }

  return Axios({
    method,
    url: callUrl,
    headers: requestHeaders,
    params,
    data,
  })
}

/**
 * Normalizes the API's `{ error: { code, message, details } }` envelope,
 * network failures, and unexpected shapes into one predictable object.
 */
export function toApiError(error) {
  if (axios.isAxiosError(error) && !error.response) {
    return { code: 'NETWORK_ERROR', message: null, details: [] }
  }

  const payload = error?.response?.data?.error
  return {
    code: payload?.code || 'UNKNOWN_ERROR',
    message: payload?.message || null,
    details: payload?.details || [],
  }
}
