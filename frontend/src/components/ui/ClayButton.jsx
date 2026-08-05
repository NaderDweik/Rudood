import { forwardRef } from 'react'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'
import { Spinner } from './Spinner'

const VARIANTS = {
  primary: 'surface-accent',
  secondary: 'surface-pressable text-clay-ink',
  ghost: 'text-clay-muted hover:text-clay-ink hover:bg-clay-sunken transition rounded-clay-md',
  danger:
    'text-white border-2 border-clay-ink shadow-clay-sm transition ' +
    'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-raised ' +
    'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ' +
    '[background:var(--color-danger)]',
}

const SIZES = {
  sm: 'h-9 px-3 text-xs gap-1.5 rounded-clay-sm',
  md: 'h-11 px-4 text-sm gap-2 rounded-clay-md',
  lg: 'h-12 px-5 text-base gap-2 rounded-clay-md',
  icon: 'h-10 w-10 rounded-clay-md',
}

export const ClayButton = forwardRef(function ClayButton(
  {
    children,
    
    className,
    variant = 'secondary',
    size = 'md',
    loading = false,
    disabled,
    leftIcon,
    rightIcon,
    fullWidth = false,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex select-none items-center justify-center font-semibold',
        'disabled:cursor-not-allowed disabled:opacity-60',
        focusRing,
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {!loading && leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  )
})

