import { useCallback, useEffect, useState } from 'react'
import { fetchAnalytics, analyticsToCsv } from '../../../mocks/analyticsMockApi.js'
import { ANALYTICS_PERIODS } from '../constants.js'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

export function useAnalytics() {
  const [period, setPeriod] = useState(ANALYTICS_PERIODS.WEEK)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchAnalytics(period, { signal })
      setData(result)
    } catch (e) {
      if (e.name !== 'AbortError') setError(e)
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    if (!USE_MOCKS) return
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  const exportCsv = useCallback(() => {
    if (!data) return
    const blob = new Blob([analyticsToCsv(data)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rudood-analytics-${period}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [data, period])

  return {
    period,
    setPeriod,
    data,
    loading,
    error,
    exportCsv,
    reload: () => load(),
  }
}
