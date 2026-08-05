import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustVariantStock,
  addToWaitlist,
  removeFromWaitlist,
  applyBulkDiscount,
  importProducts,
} from '../../../mocks/catalogMockApi.js'
import { peekOrdersStore } from '../../../mocks/ordersMockApi.js'
import { CATALOG_FILTERS } from '../constants.js'
import { getStockStatus, isDiscountActive } from '../utils/stock.js'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

function filterProducts(products, { stockFilter, search }) {
  const q = search.trim().toLowerCase()
  return products.filter((product) => {
    if (stockFilter === CATALOG_FILTERS.ARCHIVED) {
      if (product.status !== 'archived') return false
    } else if (stockFilter === CATALOG_FILTERS.ALL) {
      if (product.status === 'archived') return false
    } else if (stockFilter === CATALOG_FILTERS.LOW_STOCK) {
      if (product.status === 'archived') return false
      if (getStockStatus(product) !== 'low_stock') return false
    } else if (stockFilter === CATALOG_FILTERS.OUT_OF_STOCK) {
      if (product.status === 'archived') return false
      if (getStockStatus(product) !== 'out_of_stock') return false
    } else if (stockFilter === CATALOG_FILTERS.ON_DISCOUNT) {
      if (product.status === 'archived') return false
      if (!isDiscountActive(product.discount)) return false
    } else if (stockFilter === CATALOG_FILTERS.HAS_WAITLIST) {
      if (product.status === 'archived') return false
      if (!(product.waitlist?.length > 0)) return false
    } else if (stockFilter === CATALOG_FILTERS.ACTIVE) {
      if (product.status !== 'active') return false
    } else if (stockFilter === CATALOG_FILTERS.DRAFT) {
      if (product.status !== 'draft') return false
    }

    if (!q) return true
    const haystack = [
      product.name,
      product.description,
      product.category,
      ...(product.variants ?? []).map((v) => v.size),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}

function computeUnitsSold() {
  try {
    const orders = peekOrdersStore() ?? []
    return orders
      .filter((o) => o.status === 'delivered' || o.status === 'shipped')
      .reduce(
        (sum, order) =>
          sum + (order.items ?? []).reduce((s, item) => s + (Number(item.qty) || 0), 0),
        0,
      )
  } catch {
    return 0
  }
}

function computeStats(products) {
  const live = products.filter((p) => p.status !== 'archived')
  return {
    total: products.length,
    active: products.filter((p) => p.status === 'active').length,
    lowStock: live.filter((p) => getStockStatus(p) === 'low_stock').length,
    outOfStock: live.filter((p) => getStockStatus(p) === 'out_of_stock').length,
    onDiscount: live.filter((p) => isDiscountActive(p.discount)).length,
    waitlist: live.reduce((sum, p) => sum + (p.waitlist?.length ?? 0), 0),
    unitsSold: computeUnitsSold(),
  }
}

function upsertProduct(list, updated) {
  const idx = list.findIndex((p) => p.id === updated.id)
  if (idx === -1) return [updated, ...list]
  const next = [...list]
  next[idx] = updated
  return next.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
}

export function useCatalog() {
  const [products, setProducts] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [stockFilter, setStockFilter] = useState(CATALOG_FILTERS.ALL)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [busyVariantId, setBusyVariantId] = useState(null)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [csvOpen, setCsvOpen] = useState(false)
  const [metaOpen, setMetaOpen] = useState(false)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [csvBusy, setCsvBusy] = useState(false)
  const [waitlistBusyId, setWaitlistBusyId] = useState(null)

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchProducts({ signal })
      const sorted = [...data].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      setProducts(sorted)
      setSelectedId((prev) => (prev && sorted.some((p) => p.id === prev) ? prev : null))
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

  const filtered = useMemo(
    () => filterProducts(products, { stockFilter, search }),
    [products, stockFilter, search],
  )

  const selected = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId],
  )

  const stats = useMemo(() => computeStats(products), [products])

  const selectProduct = useCallback((id) => {
    setSelectedId(id)
  }, [])

  const saveProduct = useCallback(async (id, patch) => {
    setSaving(true)
    try {
      const updated = await updateProduct(id, patch)
      if (updated) {
        setProducts((prev) => upsertProduct(prev, updated))
        setSelectedId(updated.id)
      }
      return updated
    } finally {
      setSaving(false)
    }
  }, [])

  const adjustStock = useCallback(async (productId, variantId, delta) => {
    setBusyVariantId(variantId)
    try {
      const updated = await adjustVariantStock(productId, variantId, delta)
      if (updated) {
        setProducts((prev) => upsertProduct(prev, updated))
      }
      return updated
    } finally {
      setBusyVariantId(null)
    }
  }, [])

  const openCreateForm = useCallback(() => setFormOpen(true), [])
  const closeCreateForm = useCallback(() => setFormOpen(false), [])

  const handleCreate = useCallback(async (payload) => {
    setCreating(true)
    try {
      const created = await createProduct(payload)
      setProducts((prev) => upsertProduct(prev, created))
      setSelectedId(created.id)
      setFormOpen(false)
      return created
    } finally {
      setCreating(false)
    }
  }, [])

  const handleDelete = useCallback(async (id) => {
    setDeleting(true)
    try {
      const ok = await deleteProduct(id)
      if (!ok) return false
      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id)
        setSelectedId((curr) => {
          if (curr !== id) return curr
          return next[0]?.id ?? null
        })
        return next
      })
      return true
    } finally {
      setDeleting(false)
    }
  }, [])

  const archiveProduct = useCallback(
    async (id) => {
      setSaving(true)
      try {
        const updated = await updateProduct(id, { status: 'archived' })
        if (updated) {
          setProducts((prev) => upsertProduct(prev, updated))
          setSelectedId(updated.id)
        }
        return updated
      } finally {
        setSaving(false)
      }
    },
    [],
  )

  const handleAddWaitlist = useCallback(async (productId, entry) => {
    const updated = await addToWaitlist(productId, entry)
    if (updated) setProducts((prev) => upsertProduct(prev, updated))
    return updated
  }, [])

  const handleRemoveWaitlist = useCallback(async (productId, waitlistId) => {
    setWaitlistBusyId(waitlistId)
    try {
      const updated = await removeFromWaitlist(productId, waitlistId)
      if (updated) setProducts((prev) => upsertProduct(prev, updated))
      return updated
    } finally {
      setWaitlistBusyId(null)
    }
  }, [])

  const handleBulkDiscount = useCallback(async ({ scope, discount }) => {
    setBulkBusy(true)
    try {
      const updated = await applyBulkDiscount(scope, discount)
      setProducts((prev) => {
        let next = prev
        for (const p of updated) next = upsertProduct(next, p)
        return next
      })
      setBulkOpen(false)
      return updated
    } finally {
      setBulkBusy(false)
    }
  }, [])

  const handleCsvImport = useCallback(async (rows) => {
    setCsvBusy(true)
    try {
      const created = await importProducts(rows)
      setProducts((prev) => {
        let next = prev
        for (const p of created) next = upsertProduct(next, p)
        return next
      })
      if (created[0]) setSelectedId(created[0].id)
      setCsvOpen(false)
      return created
    } finally {
      setCsvBusy(false)
    }
  }, [])

  return {
    products: filtered,
    allProducts: products,
    isCatalogEmpty: !loading && products.length === 0,
    selected,
    selectedId,
    selectProduct,
    stockFilter,
    setStockFilter,
    search,
    setSearch,
    loading,
    error,
    stats,
    saving,
    saveProduct,
    adjustStock,
    busyVariantId,
    formOpen,
    openCreateForm,
    closeCreateForm,
    creating,
    createProduct: handleCreate,
    deleting,
    deleteProduct: handleDelete,
    archiveProduct,
    addToWaitlist: handleAddWaitlist,
    removeFromWaitlist: handleRemoveWaitlist,
    waitlistBusyId,
    bulkOpen,
    setBulkOpen,
    csvOpen,
    setCsvOpen,
    metaOpen,
    setMetaOpen,
    bulkBusy,
    csvBusy,
    applyBulkDiscount: handleBulkDiscount,
    importCsv: handleCsvImport,
    reload: () => load(),
  }
}
