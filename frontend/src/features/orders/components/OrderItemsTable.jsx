import { useTranslation } from 'react-i18next'
import { Package } from 'lucide-react'

export function OrderItemsTable({ items, currencyKey = 'orders.currency' }) {
  const { t } = useTranslation()

  if (!items?.length) {
    return <p className="text-sm font-bold text-clay-muted">{t('orders.noItems')}</p>
  }

  return (
    <>
      <ul className="space-y-3 lg:hidden">
        {items.map((line, idx) => (
          <li key={idx} className="border-2 border-clay-ink bg-clay-sunken/30 p-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-clay-ink bg-white text-clay-subtle">
                <Package className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-clay-ink">{line.name}</p>
                <p className="mt-1 text-xs font-bold text-clay-muted">
                  {line.size || '—'} · ×{line.qty}
                </p>
              </div>
              <p className="shrink-0 text-sm font-black text-clay-ink">
                {t(currencyKey)} {line.price * line.qty}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="border-b-2 border-clay-ink text-xs font-bold uppercase tracking-wide text-clay-muted">
              <th className="pb-3 text-start">{t('orders.form.itemName')}</th>
              <th className="pb-3 text-start">{t('orders.form.itemSize')}</th>
              <th className="pb-3 text-center">{t('orders.form.itemQty')}</th>
              <th className="pb-3 text-end">{t('orders.form.itemPrice')}</th>
              <th className="pb-3 text-end">{t('orders.total')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((line, idx) => (
              <tr key={idx} className="border-b border-clay-ink/15 last:border-0">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-clay-ink bg-clay-sunken text-clay-subtle">
                      <Package className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                    <span className="font-bold text-clay-ink">{line.name}</span>
                  </div>
                </td>
                <td className="py-3 font-bold text-clay-ink">{line.size || '—'}</td>
                <td className="py-3 text-center font-bold text-clay-ink">{line.qty}</td>
                <td className="py-3 text-end text-clay-muted">
                  {t(currencyKey)} {line.price}
                </td>
                <td className="py-3 text-end font-bold text-clay-ink">
                  {t(currencyKey)} {line.price * line.qty}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
