import { useState } from 'react'
import { Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ErrorState } from '../components/patterns/ErrorState'
import { ClayButton } from '../components/ui/ClayButton'
import { ClaySkeleton } from '../components/ui/ClaySkeleton'
import { useAnalytics } from '../features/analytics/hooks/useAnalytics'
import { PeriodPicker } from '../features/analytics/components/PeriodPicker'
import { KpiGrid } from '../features/analytics/components/KpiGrid'
import { SalesByCategoryChart } from '../features/analytics/components/SalesByCategoryChart'
import { BestSellersTable } from '../features/analytics/components/BestSellersTable'
import {
  DemandVsStockModal,
  DemandVsStockOpenButton,
} from '../features/analytics/components/DemandVsStockModal'

export default function AnalyticsPage() {
  const { t } = useTranslation()
  const analytics = useAnalytics()
  const [demandOpen, setDemandOpen] = useState(false)

  if (analytics.error) {
    return (
      <div className="flex flex-1 items-center justify-center overflow-hidden p-6">
        <ErrorState onRetry={analytics.reload} />
      </div>
    )
  }

  const demandRows = analytics.data?.demandVsStock ?? []

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-clay-bg">
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-black text-clay-ink sm:text-3xl">
                {t('analytics.heading')}
              </h1>
              <p className="mt-1 text-sm font-medium text-clay-muted">{t('analytics.subtitle')}</p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <PeriodPicker period={analytics.period} onChange={analytics.setPeriod} />
              <DemandVsStockOpenButton
                disabled={!analytics.data}
                count={demandRows.length}
                onClick={() => setDemandOpen(true)}
              />
              <ClayButton
                variant="secondary"
                size="sm"
                leftIcon={<Download className="h-4 w-4" />}
                disabled={!analytics.data}
                onClick={analytics.exportCsv}
              >
                {t('analytics.export')}
              </ClayButton>
            </div>
          </div>

          {analytics.loading || !analytics.data ? (
            <div className="flex flex-col gap-4">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <ClaySkeleton key={i} className="h-28 border-2 border-clay-ink" />
                ))}
              </div>
              <ClaySkeleton className="h-64 border-2 border-clay-ink" />
              <ClaySkeleton className="h-48 border-2 border-clay-ink" />
            </div>
          ) : (
            <>
              <KpiGrid kpis={analytics.data.kpis} />
              <SalesByCategoryChart categories={analytics.data.salesByCategory} />
              <BestSellersTable products={analytics.data.bestSellers} />
            </>
          )}
        </div>
      </div>

      <DemandVsStockModal
        open={demandOpen}
        onOpenChange={setDemandOpen}
        rows={demandRows}
      />
    </div>
  )
}
