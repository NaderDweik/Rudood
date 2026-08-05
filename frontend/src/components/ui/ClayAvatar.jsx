import { cn } from '../../lib/cn'

const SIZES = {
  xs: 'h-7 w-7 text-[0.65rem]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
}

function initialsOf(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase()
}

export function ClayAvatar({ src, name = '', size = 'md', className, ...props }) {
  const initials = initialsOf(name)
  return (
    <span
      className={cn(
        'surface-icon inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-clay-accent-strong',
        SIZES[size],
        className,
      )}
      {...props}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials || '•'}</span>
      )}
    </span>
  )
}
