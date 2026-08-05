import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search, Sparkles } from 'lucide-react'
import { useToast } from '../components/ui/toast-context'
import { useTranslation } from 'react-i18next'
import { ClayButton } from '../components/ui/ClayButton'
import { ClaySkeleton } from '../components/ui/ClaySkeleton'
import { ErrorState } from '../components/patterns/ErrorState'
import { EmptyState } from '../components/patterns/EmptyState'
import { useCatalog } from '../features/catalog/hooks/useCatalog'
import {
  registerShellActions,
  setShellSearch,
} from '../components/layout/shellChromeBridge'
import { StockPulseDashboard } from '../features/catalog/components/StockPulseDashboard'
import { CatalogFilters } from '../features/catalog/components/CatalogFilters'
import { ProductCard } from '../features/catalog/components/ProductCard'
import { ProductListItem } from '../features/catalog/components/ProductListItem'
import { ProductDetail } from '../features/catalog/components/ProductDetail'
import { ProductEditSheet } from '../features/catalog/components/ProductEditSheet'
import { ProductFormModal } from '../features/catalog/components/ProductFormModal'
import { BulkDiscountModal } from '../features/catalog/components/BulkDiscountModal'
import { CsvImportModal } from '../features/catalog/components/CsvImportModal'
import { MetaSyncModal } from '../features/catalog/components/MetaSyncModal'
import { CATALOG_FILTERS } from '../features/catalog/constants'

export default function CatalogPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const catalog = useCatalog()
  const location = useLocation()
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState('grid')
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    registerShellActions({ createProduct: catalog.openCreateForm })
    return () => registerShellActions({ createProduct: null })
  }, [catalog.openCreateForm])

  useEffect(() => {
    setShellSearch({ value: catalog.search, onChange: catalog.setSearch })
    return () => setShellSearch(null)
  }, [catalog.search, catalog.setSearch])

  useEffect(() => {
    if (!location.state?.openCreate) return
    catalog.openCreateForm()
    navigate('.', { replace: true, state: {} })
  }, [location.state?.openCreate, catalog.openCreateForm, navigate])

  const openEdit = (id) => {
    catalog.selectProduct(id)
    setEditOpen(true)
  }

  const closeEdit = (open) => {
    setEditOpen(open)
    if (!open) catalog.selectProduct(null)
  }

  const hasActiveFilter =
    catalog.stockFilter !== CATALOG_FILTERS.ALL || catalog.search.trim().length > 0

  if (catalog.error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <ErrorState onRetry={catalog.reload} />
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-10">
          {!catalog.loading && <StockPulseDashboard stats={catalog.stats} />}

          <section className="space-y-6">
            <CatalogFilters
              stockFilter={catalog.stockFilter}
              onStockFilterChange={catalog.setStockFilter}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onOpenBulkDiscount={() => catalog.setBulkOpen(true)}
              onOpenCsvImport={() => catalog.setCsvOpen(true)}
              onOpenMetaSync={() => catalog.setMetaOpen(true)}
            />

            {catalog.loading ? (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3'
                    : 'flex flex-col gap-2'
                }
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <ClaySkeleton
                    key={i}
                    className={viewMode === 'grid' ? 'h-[28rem]' : 'h-[5.5rem]'}
                  />
                ))}
              </div>
            ) : catalog.isCatalogEmpty ? (
              <EmptyState
                className="py-16"
                icon={<Sparkles className="h-7 w-7" strokeWidth={1.5} />}
                title={t('catalog.empty.title')}
                description={t('catalog.empty.body')}
                action={
                  <ClayButton variant="primary" size="sm" onClick={catalog.openCreateForm}>
                    {t('catalog.empty.cta')}
                  </ClayButton>
                }
              />
            ) : catalog.products.length === 0 ? (
              <EmptyState
                className="py-12"
                icon={<Search className="h-6 w-6" strokeWidth={1.5} />}
                title={t('catalog.noResults')}
                description={
                  hasActiveFilter
                    ? t('catalog.empty.filterBody')
                    : t('catalog.selectProductBody')
                }
                action={
                  hasActiveFilter ? (
                    <ClayButton
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        catalog.setStockFilter(CATALOG_FILTERS.ALL)
                        catalog.setSearch('')
                      }}
                    >
                      {t('catalog.empty.clearFilters')}
                    </ClayButton>
                  ) : null
                }
              />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
                {catalog.products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onEdit={openEdit}
                    onAdjustStock={catalog.adjustStock}
                    busyVariantId={catalog.busyVariantId}
                  />
                ))}
              </div>
            ) : (
              <div className="border-2 border-clay-ink bg-white shadow-clay-raised">
                {catalog.products.map((product) => (
                  <ProductListItem
                    key={product.id}
                    product={product}
                    selected={product.id === catalog.selectedId && editOpen}
                    onSelect={() => openEdit(product.id)}
                    onAdjustStock={catalog.adjustStock}
                    busyVariantId={catalog.busyVariantId}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ProductEditSheet
        open={editOpen && Boolean(catalog.selected)}
        onOpenChange={closeEdit}
        title={catalog.selected?.name}
      >
        <ProductDetail
          product={catalog.selected}
          onSave={catalog.saveProduct}
          onDelete={async (...args) => {
            const ok = await catalog.deleteProduct(...args)
            if (ok) setEditOpen(false)
            return ok
          }}
          onArchive={catalog.archiveProduct}
          onRemoveWaitlist={catalog.removeFromWaitlist}
          waitlistBusyId={catalog.waitlistBusyId}
          saving={catalog.saving}
          deleting={catalog.deleting}
          isCatalogEmpty={false}
          onCreateProduct={catalog.openCreateForm}
        />
      </ProductEditSheet>

      <ProductFormModal
        open={catalog.formOpen}
        onOpenChange={(open) => !open && catalog.closeCreateForm()}
        onSubmit={catalog.createProduct}
        submitting={catalog.creating}
      />
      <BulkDiscountModal
        open={catalog.bulkOpen}
        onOpenChange={catalog.setBulkOpen}
        products={catalog.allProducts}
        submitting={catalog.bulkBusy}
        onSubmit={async (payload) => {
          const updated = await catalog.applyBulkDiscount(payload)
          toast.success(t('catalog.bulkDiscount.success', { count: updated.length }))
        }}
      />
      <CsvImportModal
        open={catalog.csvOpen}
        onOpenChange={catalog.setCsvOpen}
        submitting={catalog.csvBusy}
        onSubmit={async (rows) => {
          const created = await catalog.importCsv(rows)
          toast.success(t('catalog.csv.success', { count: created.length }))
        }}
      />
      <MetaSyncModal open={catalog.metaOpen} onOpenChange={catalog.setMetaOpen} />
    </div>
  )
}
