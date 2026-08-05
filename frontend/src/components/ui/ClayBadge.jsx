import { cn } from '../../lib/cn'

const VARIANTS = {
  neutral: 'bg-clay-sunken/70 text-clay-muted',
  accent: 'bg-clay-accent-soft text-clay-accent-strong',
  secondary: 'bg-clay-secondary-soft text-clay-secondary-strong',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning-strong',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}

const DOT = {
  neutral: 'bg-clay-muted',
  accent: 'bg-clay-accent-strong',
  secondary: 'bg-clay-secondary-strong',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
}

export function ClayBadge({ children, variant = 'neutral', dot = false, className, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', DOT[variant])} />}
      {children}
    </span>
  )
}
