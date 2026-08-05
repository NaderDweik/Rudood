import { cn } from '../../lib/cn'

/** Shimmering placeholder. Compose several to mock a list/thread while loading. */
export function ClaySkeleton({ className, radius = 'rounded-clay-md', ...props }) {
  return (
    <div
      className={cn('relative overflow-hidden bg-clay-sunken/60', radius, className)}
      aria-hidden="true"
      {...props}
    >
      <div
        className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/60 to-transparent"
        style={{ animation: 'clay-shimmer 1.5s infinite' }}
      />
    </div>
  )
}
