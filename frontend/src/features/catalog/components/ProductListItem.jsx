import { useTranslation } from 'react-i18next'
import { Package } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { ClayBadge } from '../../../components/ui/ClayBadge'
import {
  PRODUCT_STATUS_VARIANT,
  STOCK_STATUS_VARIANT,
} from '../constants'
import {
  formatPrice,
  getEffectivePrice,
  getStockStatus,
  getTotalStock,
  isDiscountActive,
} from '../utils/stock'
import { QuickStockControls } from './QuickStockControls'

export function ProductListItem({
  product,
  selected,
  onSelect,
  onAdjustStock,
  busyVariantId,
}) {
  const { t } = useTranslation()
  const stockStatus = getStockStatus(product)
  const total = getTotalStock(product)
  const onSale = isDiscountActive(product.discount)
  const price = getEffectivePrice(product)

  return (
    <div
      className={cn(
        'border-b border-clay-border/70 px-4 py-3 transition',
        selected ? 'bg-clay-sunken/50' : 'hover:bg-white/30',
      )}
    >
      <button type="button" onClick={onSelect} className="flex w-full gap-3 text-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-clay-md bg-clay-sunken/60 text-clay-subtle">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <Package className="h-5 w-5" strokeWidth={1.5} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate font-semibold text-clay-ink">{product.name}</p>
            <div className="shrink-0 text-end">
              {onSale ? (
                <>
                  <p className="text-sm font-semibold text-clay-accent-strong">
                    {formatPrice(price, t('catalog.currency'))}
                  </p>
                  <p className="text-[0.65rem] text-clay-subtle line-through">
                    {formatPrice(product.basePrice, t('catalog.currency'))}
                  </p>
                </>
              ) : (
                <p className="text-sm font-semibold text-clay-ink">
                  {formatPrice(product.basePrice, t('catalog.currency'))}
                </p>
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <ClayBadge variant={STOCK_STATUS_VARIANT[stockStatus]} dot>
              {t(`catalog.stockStatus.${stockStatus}`)}
              {stockStatus !== 'out_of_stock' && (
                <span className="opacity-70">· {total}</span>
              )}
            </ClayBadge>
            {onSale && (
              <ClayBadge variant="accent">
                {product.discount.type === 'percent'
                  ? t('catalog.discount.percentBadge', { value: product.discount.value })
                  : t('catalog.discount.fixedBadge', { value: product.discount.value })}
              </ClayBadge>
            )}
          {product.status !== 'active' && (
            <ClayBadge variant={PRODUCT_STATUS_VARIANT[product.status]}>
              {t(`catalog.status.${product.status}`)}
            </ClayBadge>
          )}
          {(product.waitlist?.length ?? 0) > 0 && (
            <ClayBadge variant="info">
              {t('catalog.waitlist.badge', { count: product.waitlist.length })}
            </ClayBadge>
          )}
        </div>
        </div>
      </button>

      <QuickStockControls
        product={product}
        onAdjust={onAdjustStock}
        busyVariantId={busyVariantId}
      />
    </div>
  )
}
