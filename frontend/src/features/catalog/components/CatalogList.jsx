import { FileSpreadsheet, Percent, Plus, Radio, Search, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClaySkeleton } from '../../../components/ui/ClaySkeleton'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { EmptyState } from '../../../components/patterns/EmptyState'
import { CatalogFilters } from './CatalogFilters'
import { ProductListItem } from './ProductListItem'
import { CATALOG_FILTERS } from '../constants'

export function CatalogList({
  products,
  selectedId,
  onSelect,
  stockFilter,
  onStockFilterChange,
  search,
  onSearchChange,
  loading,
  onCreateProduct,
  onAdjustStock,
  busyVariantId,
  isCatalogEmpty,
  onOpenBulkDiscount,
  onOpenCsvImport,
  onOpenMetaSync,
}) {
  const { t } = useTranslation()
  const hasActiveFilter =
    stockFilter !== CATALOG_FILTERS.ALL || search.trim().length > 0

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="shrink-0 border-b border-clay-border p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-clay-ink">{t('catalog.title')}</h2>
          <div className="flex items-center gap-1">
            <ClayDropdown
              align="end"
              trigger={
                <ClayButton size="sm" variant="ghost" aria-label={t('catalog.tools.label')}>
                  ···
                </ClayButton>
              }
            >
              <ClayDropdown.Label>{t('catalog.tools.label')}</ClayDropdown.Label>
              <ClayDropdown.Item
                icon={<Percent className="h-3.5 w-3.5" />}
                onSelect={onOpenBulkDiscount}
              >
                {t('catalog.tools.bulkDiscount')}
              </ClayDropdown.Item>
              <ClayDropdown.Item
                icon={<FileSpreadsheet className="h-3.5 w-3.5" />}
                onSelect={onOpenCsvImport}
              >
                {t('catalog.tools.csvImport')}
              </ClayDropdown.Item>
              <ClayDropdown.Separator />
              <ClayDropdown.Item
                icon={<Radio className="h-3.5 w-3.5" />}
                onSelect={onOpenMetaSync}
              >
                {t('catalog.tools.metaSync')}
              </ClayDropdown.Item>
            </ClayDropdown>
            <ClayButton
              size="sm"
              variant="primary"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={onCreateProduct}
            >
              {t('catalog.addProduct')}
            </ClayButton>
          </div>
        </div>
        <ClayInput
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('catalog.searchPlaceholder')}
          leftIcon={<Search className="h-4 w-4" strokeWidth={1.75} />}
          aria-label={t('catalog.searchPlaceholder')}
        />
      </div>

      <div className="shrink-0">
        <CatalogFilters
          stockFilter={stockFilter}
          onStockFilterChange={onStockFilterChange}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ClaySkeleton key={i} className="h-[5.5rem] rounded-clay-md" />
            ))}
          </div>
        ) : isCatalogEmpty ? (
          <EmptyState
            className="py-10"
            icon={<Sparkles className="h-7 w-7" strokeWidth={1.5} />}
            title={t('catalog.empty.title')}
            description={t('catalog.empty.body')}
            action={
              <ClayButton variant="primary" size="sm" onClick={onCreateProduct}>
                {t('catalog.empty.cta')}
              </ClayButton>
            }
          />
        ) : products.length === 0 ? (
          <EmptyState
            className="py-8"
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
                    onStockFilterChange(CATALOG_FILTERS.ALL)
                    onSearchChange('')
                  }}
                >
                  {t('catalog.empty.clearFilters')}
                </ClayButton>
              ) : null
            }
          />
        ) : (
          products.map((product) => (
            <ProductListItem
              key={product.id}
              product={product}
              selected={product.id === selectedId}
              onSelect={() => onSelect(product.id)}
              onAdjustStock={onAdjustStock}
              busyVariantId={busyVariantId}
            />
          ))
        )}
      </div>
    </div>
  )
}
