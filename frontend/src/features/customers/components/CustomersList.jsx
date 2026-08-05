import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, MessageSquare, ShoppingBag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ClaySkeleton } from '../../../components/ui/ClaySkeleton'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { CUSTOMER_PAGE_SIZE } from '../constants'
import { CustomerFilters } from './CustomerFilters'
import { CustomerListItem } from './CustomerListItem'

function PageButton({ active, disabled, children, onClick, 'aria-label': ariaLabel }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex h-10 min-w-10 items-center justify-center border-2 border-clay-ink px-2 text-sm font-black transition',
        active && 'bg-clay-ink text-white shadow-clay-icon',
        !active && !disabled && 'bg-white text-clay-ink hover:bg-clay-secondary/20',
        disabled && 'cursor-not-allowed bg-clay-sunken text-clay-muted opacity-60',
        focusRing,
      )}
    >
      {children}
    </button>
  )
}

function CustomerMobileCard({ customer, selected, onSelect, onCreateOrder, onOpenChat, t }) {
  return (
    <article
      className={cn(
        'border-2 border-clay-ink bg-white p-4 shadow-clay-icon',
        selected && 'bg-clay-secondary/15',
      )}
    >
      <button type="button" onClick={onSelect} className="w-full text-start">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-black text-clay-ink">{customer.name}</h3>
            <p className="mt-1 text-sm text-clay-muted">{customer.city} · {customer.phone}</p>
          </div>
          <span className="shrink-0 font-display text-lg font-black text-clay-accent-strong">
            {customer.stats.totalSpent} {t('orders.currency')}
          </span>
        </div>
        <p className="mt-3 text-xs font-bold text-clay-muted">
          {t('customers.columns.orders')}: {customer.stats.orderCount}
        </p>
      </button>

      <div className="mt-4 flex gap-2 border-t-2 border-clay-ink pt-3">
        {customer.primaryConversationId ? (
          <button
            type="button"
            onClick={onOpenChat}
            className={cn(
              'inline-flex min-h-11 flex-1 items-center justify-center gap-2 border-2 border-clay-ink bg-white px-3 text-xs font-bold shadow-clay-icon',
              focusRing,
            )}
          >
            <MessageSquare className="h-4 w-4" />
            {t('customers.openChat')}
          </button>
        ) : null}
        {onCreateOrder ? (
          <button
            type="button"
            onClick={() => onCreateOrder(customer)}
            className={cn(
              'inline-flex min-h-11 flex-1 items-center justify-center gap-2 border-2 border-clay-ink bg-clay-accent px-3 text-xs font-bold shadow-clay-icon',
              focusRing,
            )}
          >
            <ShoppingBag className="h-4 w-4" />
            {t('orders.createOrder')}
          </button>
        ) : null}
      </div>
    </article>
  )
}

/**
 * Stitch customers table — filters + sort + LTV grid + 5-per-page pagination.
 */
export function CustomersList({
  customers,
  selectedId,
  onSelect,
  tagFilter,
  onTagFilterChange,
  sort,
  onSortChange,
  search,
  loading,
  onCreateOrder,
}) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const isRtl = i18n.dir() === 'rtl'
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  const totalPages = Math.max(1, Math.ceil(customers.length / CUSTOMER_PAGE_SIZE))

  useEffect(() => {
    setPage(1)
  }, [tagFilter, sort, search])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const pageItems = useMemo(() => {
    const start = (page - 1) * CUSTOMER_PAGE_SIZE
    return customers.slice(start, start + CUSTOMER_PAGE_SIZE)
  }, [customers, page])

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages],
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <CustomerFilters
        tagFilter={tagFilter}
        onTagFilterChange={onTagFilterChange}
        sort={sort}
        onSortChange={onSortChange}
      />

      <div className="space-y-3 md:hidden">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <ClaySkeleton key={i} className="h-36 border-2 border-clay-ink" />
          ))
        ) : customers.length === 0 ? (
          <p className="border-2 border-dashed border-clay-ink p-6 text-center text-sm font-bold text-clay-muted">
            {t('customers.noResults')}
          </p>
        ) : (
          pageItems.map((customer) => (
            <CustomerMobileCard
              key={customer.id}
              customer={customer}
              selected={customer.id === selectedId}
              onSelect={() => onSelect(customer.id)}
              onCreateOrder={onCreateOrder}
              onOpenChat={() =>
                navigate('/inbox', {
                  state: { conversationId: customer.primaryConversationId },
                })
              }
              t={t}
            />
          ))
        )}
      </div>

      <div className="hidden min-h-0 flex-1 overflow-auto border-2 border-clay-ink bg-white shadow-clay-icon md:block">
        <table className="w-full min-w-[40rem] border-collapse text-start">
          <thead className="sticky top-0 z-10 border-b-2 border-clay-ink bg-clay-sunken">
            <tr>
              <th className="px-4 py-3 text-start text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                {t('customers.columns.customer')}
              </th>
              <th className="hidden px-4 py-3 text-start text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60 md:table-cell">
                {t('customers.columns.contact')}
              </th>
              <th className="px-4 py-3 text-center text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                {t('customers.columns.orders')}
              </th>
              <th className="px-4 py-3 text-start text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                {t('customers.columns.ltv')}
              </th>
              <th className="px-2 py-3 text-center text-[0.65rem] font-black uppercase tracking-wide text-clay-ink/60">
                {t('customers.columns.actions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: CUSTOMER_PAGE_SIZE }).map((_, i) => (
                <tr key={i} className="border-b-2 border-clay-ink">
                  <td colSpan={5} className="p-3">
                    <ClaySkeleton className="h-14" />
                  </td>
                </tr>
              ))
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm font-bold text-clay-muted">
                  {t('customers.noResults')}
                </td>
              </tr>
            ) : (
              pageItems.map((customer) => (
                <CustomerListItem
                  key={customer.id}
                  customer={customer}
                  selected={customer.id === selectedId}
                  onSelect={() => onSelect(customer.id)}
                  onCreateOrder={onCreateOrder}
                  onOpenChat={() =>
                    navigate('/inbox', {
                      state: { conversationId: customer.primaryConversationId },
                    })
                  }
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && customers.length > 0 ? (
        <nav
          className="flex flex-wrap items-center justify-center gap-2"
          aria-label={t('customers.pagination.label')}
        >
          <PageButton
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label={t('customers.pagination.prev')}
          >
            <PrevIcon className="h-4 w-4" strokeWidth={2.5} />
          </PageButton>

          {pageNumbers.map((n) => (
            <PageButton key={n} active={n === page} onClick={() => setPage(n)}>
              {n}
            </PageButton>
          ))}

          <PageButton
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label={t('customers.pagination.next')}
          >
            <NextIcon className="h-4 w-4" strokeWidth={2.5} />
          </PageButton>
        </nav>
      ) : null}
    </div>
  )
}
