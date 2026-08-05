import { useTranslation } from 'react-i18next'
import { AnalyticsCard } from './AnalyticsCard'

const MAX_PRODUCTS = 4

export function TopProductsChart({ products, className }) {
  const { t } = useTranslation()
  const visible = products.slice(0, MAX_PRODUCTS)

  if (visible.length === 0) {
    return (
      <AnalyticsCard
        title={t('analytics.topProducts.title')}
        description={t('analytics.topProducts.subtitle')}
        className={className}
        fill
        dense
      >
        <p className="text-sm text-clay-muted">{t('analytics.topProducts.empty')}</p>
      </AnalyticsCard>
    )
  }

  const max = Math.max(...visible.map((p) => p.count), 1)

  return (
    <AnalyticsCard
      title={t('analytics.topProducts.title')}
      description={t('analytics.topProducts.subtitle')}
      className={className}
      fill
      dense
    >
      <ul className="flex flex-col gap-3">
        {visible.map((product) => (
          <li key={product.name}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
              <span className="truncate font-semibold text-clay-ink">{product.name}</span>
              <span className="shrink-0 text-xs text-clay-muted">
                {product.count} {t('analytics.topProducts.orders')} · {product.revenue}{' '}
                {t('orders.currency')}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-clay-shadow/15">
              <div
                className="h-full rounded-full bg-clay-accent transition-all"
                style={{ width: `${(product.count / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </AnalyticsCard>
  )
}
