import { Check, FileSpreadsheet, Filter, LayoutGrid, List, Percent, Radio } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { CATALOG_FILTERS } from '../constants'

/**
 * Stitch filter toolbar — ink-filled primary chips + more filters + view toggle + tools.
 */
export function CatalogFilters({
  stockFilter,
  onStockFilterChange,
  viewMode = 'grid',
  onViewModeChange,
  onOpenBulkDiscount,
  onOpenCsvImport,
  onOpenMetaSync,
}) {
  const { t } = useTranslation()

  const primaryTabs = [
    { value: CATALOG_FILTERS.ALL, label: t('catalog.filters.all') },
    { value: CATALOG_FILTERS.LOW_STOCK, label: t('catalog.filters.lowStock') },
    { value: CATALOG_FILTERS.OUT_OF_STOCK, label: t('catalog.filters.outOfStock') },
    { value: CATALOG_FILTERS.ARCHIVED, label: t('catalog.filters.archived') },
  ]

  const moreOptions = [
    { value: CATALOG_FILTERS.ON_DISCOUNT, label: t('catalog.filters.onDiscount') },
    { value: CATALOG_FILTERS.HAS_WAITLIST, label: t('catalog.filters.hasWaitlist') },
    { value: CATALOG_FILTERS.ACTIVE, label: t('catalog.filters.active') },
    { value: CATALOG_FILTERS.DRAFT, label: t('catalog.filters.draft') },
  ]

  const primaryValues = new Set(primaryTabs.map((tab) => tab.value))
  const moreActive = !primaryValues.has(stockFilter)
  const hasTools = onOpenBulkDiscount || onOpenCsvImport || onOpenMetaSync

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {primaryTabs.map((tab) => {
          const active = stockFilter === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onStockFilterChange(tab.value)}
              className={cn(
                'min-h-11 shrink-0 whitespace-nowrap border-2 border-clay-ink px-5 py-2 text-sm font-bold transition-colors lg:min-h-0',
                active
                  ? 'bg-clay-ink text-white'
                  : 'bg-white text-clay-ink hover:bg-clay-secondary/20',
                focusRing,
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div className="flex items-center gap-2">
        {hasTools ? (
          <ClayDropdown
            align="end"
            trigger={
              <button
                type="button"
                aria-label={t('catalog.tools.label')}
                className={cn(
                  'inline-flex h-11 items-center justify-center border-2 border-clay-ink bg-white px-3 text-sm font-bold shadow-clay-icon transition lg:h-10',
                  'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
                  'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
                  focusRing,
                )}
              >
                ···
              </button>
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
        ) : null}
        <ClayDropdown
          align="end"
          trigger={
            <button
              type="button"
              aria-label={t('catalog.filters.moreLabel')}
              className={cn(
                'inline-flex h-11 w-11 items-center justify-center border-2 border-clay-ink bg-white shadow-clay-icon transition lg:h-10 lg:w-10',
                'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
                'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
                moreActive && 'bg-clay-secondary/40',
                focusRing,
              )}
            >
              <Filter className="h-5 w-5" strokeWidth={2} />
            </button>
          }
        >
          <ClayDropdown.Label>{t('catalog.filters.moreLabel')}</ClayDropdown.Label>
          {moreOptions.map((opt) => (
            <ClayDropdown.Item
              key={opt.value}
              onSelect={() => onStockFilterChange(opt.value)}
            >
              <span className="flex-1">{opt.label}</span>
              {opt.value === stockFilter && <Check className="h-3.5 w-3.5 shrink-0" />}
            </ClayDropdown.Item>
          ))}
        </ClayDropdown>
        {onViewModeChange ? (
          <button
            type="button"
            aria-label={
              viewMode === 'grid' ? t('catalog.view.list') : t('catalog.view.grid')
            }
            onClick={() => onViewModeChange(viewMode === 'grid' ? 'list' : 'grid')}
            className={cn(
              'inline-flex h-11 w-11 items-center justify-center border-2 border-clay-ink bg-white shadow-clay-icon transition lg:h-10 lg:w-10',
              'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
              'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
              focusRing,
            )}
          >
            {viewMode === 'grid' ? (
              <List className="h-5 w-5" strokeWidth={2} />
            ) : (
              <LayoutGrid className="h-5 w-5" strokeWidth={2} />
            )}
          </button>
        ) : null}
      </div>
    </div>
  )
}
