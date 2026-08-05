import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Package } from 'lucide-react'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { ClayInput } from '../../../components/ui/ClayInput'
import { peekCatalogStore } from '../../../mocks/catalogMockApi.js'
import { peekSettingsStore } from '../../../mocks/settingsMockApi.js'
import { buildProductCardPayload } from '../../catalog/utils/aiReplyPreview'
import { formatPrice, getStockStatus } from '../../catalog/utils/stock'
import { STOCK_STATUS_VARIANT } from '../../catalog/constants'
import { ClayBadge } from '../../../components/ui/ClayBadge'

/**
 * Pick an active catalog product to attach as a product card / caption.
 */
export function ProductCardPicker({
  onSelect,
  disabled,
  labelKey = 'inbox.attachProduct',
  trigger,
}) {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')

  const products = useMemo(() => {
    const all = peekCatalogStore().filter((p) => p.status === 'active')
    const q = search.trim().toLowerCase()
    if (!q) return all
    return all.filter((p) => p.name.toLowerCase().includes(q))
  }, [search])

  const handleSelect = (product) => {
    const personality = peekSettingsStore()?.personality ?? {}
    const card = buildProductCardPayload(product, {
      dialect: personality.dialect ?? 'jordanian',
      mentionLowStock: personality.mentionLowStock !== false,
      mentionDiscounts: personality.mentionDiscounts !== false,
      currencyLabel: t('catalog.currency'),
    })
    onSelect?.(card)
    setSearch('')
  }

  return (
    <ClayDropdown
      align="start"
      className="max-h-72 w-72 overflow-hidden"
      trigger={
        trigger ?? (
          <ClayButton
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            aria-label={t(labelKey)}
            title={t(labelKey)}
          >
            <Package className="h-4 w-4 text-clay-accent-strong" strokeWidth={1.75} />
          </ClayButton>
        )
      }
    >
      <ClayDropdown.Label>{t(labelKey)}</ClayDropdown.Label>
      <div className="px-2 pb-2" onKeyDown={(e) => e.stopPropagation()}>
        <ClayInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('catalog.searchPlaceholder')}
          className="py-2 text-xs"
        />
      </div>
      <div className="max-h-48 overflow-y-auto">
        {products.length === 0 ? (
          <p className="px-3 py-2 text-xs text-clay-muted">{t('catalog.noResults')}</p>
        ) : (
          products.map((product) => {
            const status = getStockStatus(product)
            return (
              <ClayDropdown.Item key={product.id} onSelect={() => handleSelect(product)}>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-start">
                  <span className="truncate text-sm font-medium">{product.name}</span>
                  <span className="flex items-center gap-1.5 text-[0.65rem] text-clay-muted">
                    {formatPrice(product.basePrice, t('catalog.currency'))}
                    <ClayBadge variant={STOCK_STATUS_VARIANT[status]} className="px-1.5 py-0">
                      {t(`catalog.stockStatus.${status}`)}
                    </ClayBadge>
                  </span>
                </div>
              </ClayDropdown.Item>
            )
          })
        )}
      </div>
    </ClayDropdown>
  )
}
