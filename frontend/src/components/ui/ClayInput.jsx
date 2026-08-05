import { forwardRef, useId } from 'react'
import { cn } from '../../lib/cn'
import { focusWithin } from '../../lib/styles'

export const ClayInput = forwardRef(function ClayInput(
  {
    label,
    error,
    hint,
    id,
    className,
    containerClassName,
    leftIcon,
    endIcon,
    labelEnd,
    brutal = false,
    ...props
  },
  ref,
) {
  const autoId = useId()
  const inputId = id || props.name || autoId
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className={cn('flex flex-col gap-1.5 text-start', containerClassName)}>
      {(label || labelEnd) && (
        <div className="flex items-baseline justify-between gap-3">
          {label ? (
            <label
              htmlFor={inputId}
              className={cn('text-sm text-clay-ink', brutal ? 'font-bold' : 'font-medium')}
            >
              {label}
            </label>
          ) : (
            <span />
          )}
          {labelEnd}
        </div>
      )}
      <div
        className={cn(
          'flex items-center transition',
          brutal
            ? 'border-2 border-clay-ink bg-white'
            : cn('surface-inset rounded-clay-md', focusWithin),
          error && 'outline-2 outline-danger/60',
        )}
      >
        {leftIcon && <span className="ps-3 text-clay-ink">{leftIcon}</span>}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full bg-transparent px-4 py-3 text-sm text-clay-ink outline-none placeholder:text-clay-subtle',
            !brutal && 'rounded-clay-md',
            leftIcon && 'ps-2',
            endIcon && 'pe-2',
            // Kill browser autofill yellow wash
            '[&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_white]',
            '[&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-clay-ink)]',
            className,
          )}
          {...props}
        />
        {endIcon && <span className="pe-3 text-clay-ink">{endIcon}</span>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-clay-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
})
