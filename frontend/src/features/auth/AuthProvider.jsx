import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api'
import { removeLegacyStoredSession, subscribeToSessionExpiration } from './authSession'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [merchant, setMerchant] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    removeLegacyStoredSession()
    const unsubscribe = subscribeToSessionExpiration(() => setMerchant(null))

    authApi
      .restoreSession()
      .then((restoredMerchant) => {
        if (active) setMerchant(restoredMerchant)
      })
      .catch(() => {
        if (active) setMerchant(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const nextMerchant = await authApi.login(credentials)
    setMerchant(nextMerchant)
    return nextMerchant
  }, [])

  const signup = useCallback(async (details) => {
    const nextMerchant = await authApi.signup(details)
    setMerchant(nextMerchant)
    return nextMerchant
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setMerchant(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      merchant,
      loading,
      authenticated: Boolean(merchant),
      login,
      signup,
      logout,
    }),
    [merchant, loading, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
