import { useTranslation } from 'react-i18next'
import { Mail, MoreHorizontal, Phone } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { ChannelIcon } from '../../inbox/components/ChannelIcon'

function avatarTone(customer) {
  if (customer.tags?.includes('vip')) return 'bg-clay-secondary text-clay-ink'
  if (customer.tags?.includes('new_lead')) return 'bg-clay-accent text-white'
  return 'bg-clay-sunken text-clay-ink'
}

/**
 * Stitch customer table row.
 */
export function CustomerListItem({ customer, selected, onSelect, onOpenChat, onCreateOrder }) {
  const { t } = useTranslation()
  const isVip = customer.tags?.includes('vip')
  const isNew = customer.tags?.includes('new_lead')

  return (
    <tr
      className={cn(
        'cursor-pointer border-b-2 border-clay-ink transition',
        selected ? 'bg-clay-secondary/15' : 'bg-white hover:bg-clay-sunken/40',
      )}
      onClick={onSelect}
    >
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center border-2 border-clay-ink font-display text-lg font-black shadow-clay-icon',
              avatarTone(customer),
            )}
          >
            {customer.name?.charAt(0) ?? '?'}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-base font-bold text-clay-ink">{customer.name}</span>
              {isVip ? (
                <span className="border-2 border-clay-ink bg-clay-ink px-1.5 py-0.5 text-[0.6rem] font-bold text-clay-secondary">
                  {t('inbox.tags.vip')}
                </span>
              ) : null}
              {isNew && !isVip ? (
                <span className="border-2 border-clay-ink bg-clay-accent px-1.5 py-0.5 text-[0.6rem] font-bold text-white">
                  {t('customers.badge.new')}
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 truncate text-sm text-clay-muted">{customer.city}</p>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-4 md:table-cell">
        <div className="space-y-1.5 text-sm font-medium text-clay-ink">
          <p className="flex items-center gap-1.5" dir="ltr">
            <Phone className="h-3.5 w-3.5 shrink-0 text-clay-muted" strokeWidth={2} />
            {customer.phone}
          </p>
          <p className="flex items-center gap-1.5 text-clay-muted">
            <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            {customer.email || t('customers.noEmail')}
          </p>
          <div className="flex items-center gap-1.5 pt-0.5">
            {customer.channels.map((ch) => (
              <ChannelIcon key={ch} channel={ch} size="sm" />
            ))}
          </div>
        </div>
      </td>

      <td className="px-4 py-4 text-center">
        <span className="font-display text-xl font-black tabular-nums text-clay-ink">
          {customer.stats.orderCount}
        </span>
      </td>

      <td className="px-4 py-4 text-start">
        <span
          className={cn(
            'text-lg font-black tabular-nums',
            customer.stats.totalSpent > 0 ? 'text-clay-accent-strong' : 'text-clay-ink',
          )}
        >
          {customer.stats.totalSpent} {t('orders.currency')}
        </span>
      </td>

      <td className="px-2 py-4 text-center" onClick={(e) => e.stopPropagation()}>
        <ClayDropdown
          align="end"
          trigger={
            <button
              type="button"
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center border-2 border-clay-ink bg-white text-clay-ink shadow-clay-icon',
                focusRing,
              )}
              aria-label={t('customers.actions')}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          }
        >
          <ClayDropdown.Item onSelect={onSelect}>{t('customers.viewProfile')}</ClayDropdown.Item>
          {customer.primaryConversationId ? (
            <ClayDropdown.Item onSelect={onOpenChat}>{t('customers.openChat')}</ClayDropdown.Item>
          ) : null}
          {onCreateOrder ? (
            <ClayDropdown.Item onSelect={() => onCreateOrder(customer)}>
              {t('orders.createOrder')}
            </ClayDropdown.Item>
          ) : null}
        </ClayDropdown>
      </td>
    </tr>
  )
}
