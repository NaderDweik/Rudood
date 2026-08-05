import { useTranslation } from 'react-i18next'
import { Package } from 'lucide-react'
import { ClayBadge } from '../../../components/ui/ClayBadge'
import { STOCK_STATUS_VARIANT } from '../../catalog/constants'
import { formatPrice } from '../../catalog/utils/stock'

/** Shared product card UI for inbox messages + composer preview. */
export function InboxProductCard({ product, caption }) {
  const { t } = useTranslation()
  if (!product) return null

  return (
    <div className="overflow-hidden border-2 border-clay-ink bg-white shadow-clay-icon">
      <div className="flex gap-3 p-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-clay-md bg-clay-sunken/60 text-clay-subtle">
          <Package className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-clay-ink">{product.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {product.onSale ? (
              <>
                <span className="text-sm font-semibold text-clay-accent-strong">
                  {formatPrice(product.price, t('catalog.currency'))}
                </span>
                <span className="text-xs text-clay-subtle line-through">
                  {formatPrice(product.basePrice, t('catalog.currency'))}
                </span>
              </>
            ) : (
              <span className="text-sm font-semibold text-clay-ink">
                {formatPrice(product.price ?? product.basePrice, t('catalog.currency'))}
              </span>
            )}
            {product.stockStatus && (
              <ClayBadge variant={STOCK_STATUS_VARIANT[product.stockStatus]} className="px-1.5 py-0">
                {t(`catalog.stockStatus.${product.stockStatus}`)}
              </ClayBadge>
            )}
          </div>
          {product.sizes && (
            <p className="mt-1 text-[0.65rem] text-clay-muted">
              {t('inbox.productCard.sizes')}: {product.sizes}
            </p>
          )}
        </div>
      </div>
      {caption && (
        <p className="border-t border-clay-border/50 px-3 py-2 text-xs leading-relaxed text-clay-ink">
          {caption}
        </p>
      )}
    </div>
  )
}
