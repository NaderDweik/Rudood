/**
 * Shared shell actions — AppHeader always shows New product + New order.
 * Feature pages register handlers while mounted; otherwise AppHeader navigates
 * to the page with `state.openCreate`.
 *
 * Snapshot is cached so useSyncExternalStore does not loop.
 */
let actions = {
  createProduct: null,
  createOrder: null,
}

let searchState = {
  value: '',
  onChange: null,
}

let cachedSnapshot = {
  createProduct: null,
  createOrder: null,
  search: '',
  onSearchChange: null,
}

const listeners = new Set()

function buildSnapshot() {
  return {
    createProduct: actions.createProduct,
    createOrder: actions.createOrder,
    search: searchState.value ?? '',
    onSearchChange: searchState.onChange,
  }
}

function snapshotsEqual(a, b) {
  return (
    a.createProduct === b.createProduct &&
    a.createOrder === b.createOrder &&
    a.search === b.search &&
    a.onSearchChange === b.onSearchChange
  )
}

function emit() {
  const next = buildSnapshot()
  if (snapshotsEqual(cachedSnapshot, next)) return
  cachedSnapshot = next
  for (const listener of listeners) listener()
}

export function subscribeShellChrome(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Stable reference until data actually changes. */
export function getShellSnapshot() {
  return cachedSnapshot
}

export function registerShellActions(partial) {
  const next = {
    createProduct:
      partial.createProduct !== undefined ? partial.createProduct : actions.createProduct,
    createOrder:
      partial.createOrder !== undefined ? partial.createOrder : actions.createOrder,
  }
  if (
    next.createProduct === actions.createProduct &&
    next.createOrder === actions.createOrder
  ) {
    return
  }
  actions = next
  emit()
}

export function setShellSearch(next) {
  if (!next) {
    if (searchState.value === '' && searchState.onChange === null) return
    searchState = { value: '', onChange: null }
    emit()
    return
  }
  const value = next.value ?? ''
  const onChange = next.onChange ?? null
  if (searchState.value === value && searchState.onChange === onChange) return
  searchState = { value, onChange }
  emit()
}

/** @deprecated Use registerShellActions + setShellSearch */
export function setShellChrome(next) {
  if (!next) {
    registerShellActions({ createProduct: null, createOrder: null })
    setShellSearch(null)
    return
  }
  if (next.primaryAction?.labelKey === 'catalog.addProduct') {
    registerShellActions({ createProduct: next.primaryAction.onClick ?? null })
  }
  if (next.primaryAction?.labelKey === 'orders.createOrder') {
    registerShellActions({ createOrder: next.primaryAction.onClick ?? null })
  }
  if (next.onSearchChange) {
    setShellSearch({ value: next.search ?? '', onChange: next.onSearchChange })
  } else {
    setShellSearch(null)
  }
}

export const getShellChromeSnapshot = getShellSnapshot
