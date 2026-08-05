import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { isToday } from 'date-fns'
import {
  fetchOrders,
  createOrder,
  askCodConfirmation,
  confirmCod,
  updateOrderStatus,
  adjustOrderStock,
} from '../../../mocks/ordersMockApi.js'
import { ORDER_FILTERS, PAYMENT_FILTERS } from '../constants.js'
import { getCodFlowState } from '../utils/timeline.js'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

function filterOrders(orders, { statusFilter, paymentFilter, search }) {
  const q = search.trim().toLowerCase()
  return orders.filter((order) => {
    if (statusFilter === ORDER_FILTERS.PENDING && order.status !== 'pending') return false
    if (statusFilter === ORDER_FILTERS.COD_CONFIRMED && order.status !== 'cod_confirmed') return false
    if (statusFilter === ORDER_FILTERS.SHIPPED && order.status !== 'shipped') return false
    if (statusFilter === ORDER_FILTERS.DELIVERED && order.status !== 'delivered') return false
    if (
      statusFilter === ORDER_FILTERS.CANCELLED_ISSUE &&
      order.status !== 'cancelled' &&
      order.status !== 'issue'
    ) {
      return false
    }

    if (paymentFilter === PAYMENT_FILTERS.COD && order.paymentMethod !== 'cod') return false
    if (paymentFilter === PAYMENT_FILTERS.CLIQ && order.paymentMethod !== 'cliq') return false
    if (paymentFilter === PAYMENT_FILTERS.TRANSFER && order.paymentMethod !== 'transfer') return false

    if (!q) return true
    const haystack = [
      order.id,
      order.customer.name,
      order.customer.phone,
      order.deliveryAddress,
      order.items.map((i) => i.name).join(' '),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}

function computeStats(orders) {
  const todayOrders = orders.filter((o) => isToday(new Date(o.createdAt)))
  const pool = todayOrders.length > 0 ? todayOrders : orders

  return {
    pending: pool.filter((o) => o.status === 'pending').length,
    codWaiting: pool.filter(
      (o) => o.paymentMethod === 'cod' && !o.codConfirmed && getCodFlowState(o) === 'awaiting',
    ).length,
    delivered: pool.filter((o) => o.status === 'delivered').length,
    isToday: todayOrders.length > 0,
  }
}

function upsertOrder(list, updated) {
  const idx = list.findIndex((o) => o.id === updated.id)
  if (idx === -1) return [updated, ...list]
  const next = [...list]
  next[idx] = updated
  return next.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function useOrders() {
  const location = useLocation()
  const [orders, setOrders] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [statusFilter, setStatusFilter] = useState(ORDER_FILTERS.ALL)
  const [paymentFilter, setPaymentFilter] = useState(PAYMENT_FILTERS.ALL)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionBusy, setActionBusy] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [formPrefill, setFormPrefill] = useState(null)
  const [creating, setCreating] = useState(false)

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchOrders({ signal })
      const sorted = [...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      setOrders(sorted)
      setSelectedId((prev) => prev ?? sorted[0]?.id ?? null)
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
    const orderId = location.state?.orderId
    const customerId = location.state?.customerId
    if (loading) return

    if (orderId && orders.some((o) => o.id === orderId)) {
      setSelectedId(orderId)
      return
    }

    if (customerId) {
      const match = orders.find((o) => o.customer.id === customerId)
      if (match) setSelectedId(match.id)
    }
  }, [location.state?.orderId, location.state?.customerId, loading, orders])

  const filtered = useMemo(
    () => filterOrders(orders, { statusFilter, paymentFilter, search }),
    [orders, statusFilter, paymentFilter, search],
  )

  const selected = useMemo(
    () => orders.find((o) => o.id === selectedId) ?? null,
    [orders, selectedId],
  )

  const stats = useMemo(() => computeStats(orders), [orders])

  const selectOrder = useCallback((id) => {
    setSelectedId(id)
  }, [])

  const applyUpdate = useCallback((updated) => {
    if (!updated) return
    setOrders((prev) => upsertOrder(prev, updated))
    setSelectedId(updated.id)
  }, [])

  const runAction = useCallback(async (fn) => {
    setActionBusy(true)
    try {
      const updated = await fn()
      applyUpdate(updated)
    } finally {
      setActionBusy(false)
    }
  }, [applyUpdate])

  const handleAskCod = useCallback(
    (id) => runAction(() => askCodConfirmation(id)),
    [runAction],
  )

  const handleConfirmCod = useCallback(
    (id) => runAction(() => confirmCod(id)),
    [runAction],
  )

  const handleUpdateStatus = useCallback(
    (id, status) => runAction(() => updateOrderStatus(id, status)),
    [runAction],
  )

  const handleAdjustStock = useCallback(
    (id) => runAction(() => adjustOrderStock(id)),
    [runAction],
  )

  const openCreateForm = useCallback((prefill = null) => {
    setFormPrefill(prefill)
    setFormOpen(true)
  }, [])

  const closeCreateForm = useCallback(() => {
    setFormOpen(false)
    setFormPrefill(null)
  }, [])

  const handleCreateOrder = useCallback(
    async (payload) => {
      setCreating(true)
      try {
        const created = await createOrder(payload)
        setOrders((prev) => upsertOrder(prev, created))
        setSelectedId(created.id)
        setFormOpen(false)
        setFormPrefill(null)
        return created
      } finally {
        setCreating(false)
      }
    },
    [],
  )

  return {
    orders: filtered,
    allOrders: orders,
    selected,
    selectedId,
    selectOrder,
    statusFilter,
    setStatusFilter,
    paymentFilter,
    setPaymentFilter,
    search,
    setSearch,
    loading,
    error,
    stats,
    actionBusy,
    formOpen,
    formPrefill,
    openCreateForm,
    closeCreateForm,
    creating,
    createOrder: handleCreateOrder,
    askCod: handleAskCod,
    confirmCod: handleConfirmCod,
    updateStatus: handleUpdateStatus,
    adjustStock: handleAdjustStock,
    reload: () => load(),
  }
}
