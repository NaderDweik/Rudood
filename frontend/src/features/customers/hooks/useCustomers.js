import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  fetchCustomers,
  saveCustomerNotes,
  saveCustomerTags,
} from '../../../mocks/customersMockApi.js'
import { CUSTOMER_FILTERS, CUSTOMER_SORT } from '../constants.js'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

function filterAndSort(customers, { tagFilter, search, sort }) {
  const q = search.trim().toLowerCase()

  let list = customers.filter((c) => {
    if (tagFilter === CUSTOMER_FILTERS.VIP && !c.tags.includes('vip')) return false
    if (tagFilter === CUSTOMER_FILTERS.NEW_LEAD && !c.tags.includes('new_lead')) return false
    if (tagFilter === CUSTOMER_FILTERS.HAS_ORDERS && c.stats.orderCount === 0) return false
    if (tagFilter === CUSTOMER_FILTERS.NO_ORDERS && c.stats.orderCount > 0) return false

    if (!q) return true
    const haystack = [c.name, c.phone, c.city, c.notes, c.tags.join(' ')].join(' ').toLowerCase()
    return haystack.includes(q)
  })

  list = [...list].sort((a, b) => {
    if (sort === CUSTOMER_SORT.TOTAL_SPENT) return b.stats.totalSpent - a.stats.totalSpent
    if (sort === CUSTOMER_SORT.NAME) return a.name.localeCompare(b.name, 'ar')
    return new Date(b.lastActiveAt) - new Date(a.lastActiveAt)
  })

  return list
}

function computeStats(customers) {
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
  return {
    total: customers.length,
    vip: customers.filter((c) => c.tags.includes('vip')).length,
    repeatBuyers: customers.filter((c) => c.stats.orderCount > 1).length,
    newThisMonth: customers.filter((c) => new Date(c.firstContactAt).getTime() >= monthAgo)
      .length,
  }
}

export function useCustomers() {
  const location = useLocation()
  const [customers, setCustomers] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [tagFilter, setTagFilter] = useState(CUSTOMER_FILTERS.ALL)
  const [sort, setSort] = useState(CUSTOMER_SORT.LAST_ACTIVE)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [savingNotes, setSavingNotes] = useState(false)

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchCustomers({ signal })
      setCustomers(data)
      setSelectedId((prev) => prev ?? data[0]?.id ?? null)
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

  useEffect(() => {
    const customerId = location.state?.customerId
    if (!customerId || loading) return
    if (customers.some((c) => c.id === customerId)) {
      setSelectedId(customerId)
    }
  }, [location.state?.customerId, loading, customers])

  const filtered = useMemo(
    () => filterAndSort(customers, { tagFilter, search, sort }),
    [customers, tagFilter, search, sort],
  )

  const selected = useMemo(
    () => customers.find((c) => c.id === selectedId) ?? null,
    [customers, selectedId],
  )

  const stats = useMemo(() => computeStats(customers), [customers])

  const selectCustomer = useCallback((id) => {
    setSelectedId(id)
  }, [])

  const refresh = useCallback(async () => {
    const data = await fetchCustomers()
    setCustomers(data)
    return data
  }, [])

  const saveNotes = useCallback(
    async (notes) => {
      if (!selectedId) return
      setSavingNotes(true)
      try {
        await saveCustomerNotes(selectedId, notes)
        await refresh()
      } finally {
        setSavingNotes(false)
      }
    },
    [selectedId, refresh],
  )

  const updateTags = useCallback(
    async (tags) => {
      if (!selectedId) return
      await saveCustomerTags(selectedId, tags)
      await refresh()
    },
    [selectedId, refresh],
  )

  return {
    customers: filtered,
    selected,
    selectedId,
    selectCustomer,
    tagFilter,
    setTagFilter,
    sort,
    setSort,
    search,
    setSearch,
    loading,
    error,
    stats,
    savingNotes,
    saveNotes,
    updateTags,
    reload: () => load(),
  }
}
