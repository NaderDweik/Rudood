import { cn } from '../../lib/cn'

export function PageHeader({ title, subtitle, icon, actions, className }) {
  return (
    <header className={cn('flex items-start justify-between gap-4 text-start', className)}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className="surface-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-clay-md text-clay-accent-strong">
            {icon}
          </div>
        )}
        <div>
          <h1 className="font-display text-xl text-clay-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-clay-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  )
}
