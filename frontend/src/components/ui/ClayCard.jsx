import { cn } from '../../lib/cn'

const SURFACES = {
  raised: 'surface-raised',
  raisedSm: 'surface-raised-sm',
  inset: 'surface-inset',
  flat: 'bg-clay-surface/60 border border-clay-border/80',
}

const PADDING = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}

export function ClayCard({
  as: Tag = 'div',
  surface = 'raised',
  padding = 'md',
  radius = 'rounded-clay-lg',
  className,
  children,
  ...props
}) {
  return (
    <Tag className={cn(SURFACES[surface], PADDING[padding], radius, className)} {...props}>
      {children}
    </Tag>
  )
}
