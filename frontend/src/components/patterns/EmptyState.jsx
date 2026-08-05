import { cn } from '../../lib/cn'

export function EmptyState({ icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-1 items-center justify-center p-6', className)}>
      <div className="surface-inset flex max-w-sm flex-col items-center rounded-clay-2xl px-10 py-12 text-center">
        {icon && (
          <div className="surface-icon mb-4 flex h-14 w-14 items-center justify-center rounded-clay-lg text-clay-accent">
            {icon}
          </div>
        )}
        <p className="font-medium text-clay-ink">{title}</p>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-clay-muted">{description}</p>
        )}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  )
}
