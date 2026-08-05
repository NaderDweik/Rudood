import { cn } from '../../../lib/cn'

/**
 * Outer settings content card — ink border + hard shadow (Stitch panel).
 */
export function SettingsSection({ title, description, children, className, bodyClassName }) {
  return (
    <section
      className={cn(
        'border-2 border-clay-ink bg-white p-6 shadow-clay-sm sm:p-8',
        className,
      )}
    >
      {(title || description) && (
        <div className="mb-8 border-b-2 border-clay-ink pb-6">
          {title ? (
            <h3 className="font-display text-xl font-bold text-clay-ink sm:text-2xl">{title}</h3>
          ) : null}
          {description ? (
            <p className="mt-1 text-sm text-clay-muted sm:text-base">{description}</p>
          ) : null}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}

/**
 * Inner block with Stitch color bar (yellow / pink / ink).
 */
export function SettingsBlock({ title, tone = 'yellow', children, className }) {
  return (
    <div className={cn('mb-10 last:mb-0', className)}>
      {title ? (
        <h4 className="mb-6 flex items-center gap-2 text-lg font-bold text-clay-ink">
          <span
            className={cn(
              'block h-6 w-2 shrink-0 border border-clay-ink',
              tone === 'yellow' && 'bg-clay-secondary',
              tone === 'pink' && 'bg-clay-accent',
              tone === 'ink' && 'bg-clay-ink',
            )}
            aria-hidden
          />
          {title}
        </h4>
      ) : null}
      {children}
    </div>
  )
}
