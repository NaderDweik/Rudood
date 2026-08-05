import { useCallback, useEffect, useState } from 'react'
import {
  fetchSettings,
  updateSettingsSection,
} from '../../../mocks/settingsMockApi.js'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

export function useSettings() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchSettings({ signal })
      setSettings(data)
    } catch (e) {
      if (e.name !== 'AbortError') setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!USE_MOCKS) return
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  const saveSection = useCallback(async (section, patch) => {
    setSaving(true)
    try {
      const updated = await updateSettingsSection(section, patch)
      setSettings(updated)
      return updated
    } finally {
      setSaving(false)
    }
  }, [])

  return {
    settings,
    loading,
    error,
    saving,
    saveSection,
    reload: () => load(),
  }
}
