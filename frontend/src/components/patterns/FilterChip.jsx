import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'

export function FilterChip({ active, onClick, children, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-clay-md border-2 border-clay-ink px-2.5 text-sm font-medium leading-none transition',
        focusRing,
        active
          ? 'bg-clay-secondary-soft text-clay-secondary-strong'
          : 'bg-clay-raised text-clay-muted hover:bg-clay-surface hover:text-clay-ink',
        className,
      )}
    >
      {children}
    </button>
  )
}
