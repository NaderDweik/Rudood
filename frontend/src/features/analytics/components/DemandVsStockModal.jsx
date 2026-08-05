import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { PackageSearch } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayModal } from '../../../components/ui/ClayModal'

const STATUS_LABEL = {
  in_stock: 'bg-success-soft/70 text-success border-success/40',
  low_stock: 'bg-warning-soft text-clay-ink border-clay-ink/25',
  out_of_stock: 'bg-danger-soft/80 text-danger border-danger/35',
  missing: 'bg-clay-sunken text-clay-muted border-clay-border',
}

/**
 * Demand vs stock as a neo-brutal modal (opened from Analytics).
 */
export function DemandVsStockModal({ open, onOpenChange, rows }) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <ClayModal
      open={open}
      onOpenChange={onOpenChange}
      size="2xl"
      title={t('analytics.demandVsStock.title')}
      description={t('analytics.demandVsStock.subtitle')}
      className="border-2 border-clay-ink shadow-clay-panel"
    >
      <div className="max-h-[min(70vh,36rem)] overflow-y-auto">
        {!rows?.length ? (
          <p className="text-sm font-bold text-clay-muted">{t('analytics.demandVsStock.empty')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {rows.map((row) => (
              <li
                key={row.name}
                className="flex flex-wrap items-center justify-between gap-2 border-2 border-clay-ink bg-clay-sunken/30 px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-clay-ink">{row.name}</p>
                  <p className="mt-0.5 truncate text-xs font-bold text-clay-muted">
                    {t('analytics.demandVsStock.demand', { count: row.demand })}
                    {' · '}
                    {row.inCatalog
                      ? t('analytics.demandVsStock.stock', { count: row.stock })
                      : t('analytics.demandVsStock.notInCatalog')}
                  </p>
                </div>
                <div className="flex w-full shrink-0 flex-wrap items-center gap-3 sm:w-auto">
                  <span
                    className={cn(
                      'inline-flex items-center border px-3 py-1.5 text-xs font-bold uppercase tracking-wide',
                      row.inCatalog
                        ? STATUS_LABEL[row.stockStatus]
                        : STATUS_LABEL.missing,
                    )}
                  >
                    {row.inCatalog
                      ? t(`catalog.stockStatus.${row.stockStatus}`)
                      : t('analytics.demandVsStock.gap')}
                  </span>
                  {row.needsRestock ? (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenChange?.(false)
                        navigate('/catalog')
                      }}
                      className="inline-flex h-11 min-w-[5.5rem] flex-1 items-center justify-center border-2 border-clay-ink bg-clay-secondary px-4 text-sm font-black text-clay-ink shadow-clay-icon transition hover:translate-x-px hover:translate-y-px hover:shadow-none sm:flex-none"
                    >
                      {t('analytics.demandVsStock.restock')}
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ClayModal>
  )
}

export function DemandVsStockOpenButton({ onClick, disabled, count }) {
  const { t } = useTranslation()
  return (
    <ClayButton
      variant="primary"
      size="sm"
      leftIcon={<PackageSearch className="h-4 w-4" />}
      disabled={disabled}
      onClick={onClick}
    >
      {t('analytics.demandVsStock.open')}
      {typeof count === 'number' && count > 0 ? ` (${count})` : ''}
    </ClayButton>
  )
}
