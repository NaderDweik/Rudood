import { cn } from '../../../lib/cn'

/**
 * Neo-brutal analytics panel — ink border + hard shadow.
 */
export function AnalyticsCard({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}) {
  return (
    <section
      className={cn(
        'flex flex-col border-2 border-clay-ink bg-white shadow-clay-icon',
        className,
      )}
    >
      {(title || action) && (
        <header className="flex shrink-0 items-start justify-between gap-3 border-b-2 border-clay-ink bg-clay-sunken/40 px-4 py-3">
          <div className="min-w-0">
            {title ? (
              <h3 className="font-display text-base font-black text-clay-ink sm:text-lg">
                {title}
              </h3>
            ) : null}
            {description ? (
              <p className="mt-0.5 text-xs font-bold text-clay-muted">{description}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      )}
      <div className={cn('min-h-0 flex-1 p-4', bodyClassName)}>{children}</div>
    </section>
  )
}
