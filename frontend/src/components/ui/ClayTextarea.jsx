import { forwardRef, useId } from 'react'
import { cn } from '../../lib/cn'
import { focusWithin } from '../../lib/styles'

export const ClayTextarea = forwardRef(function ClayTextarea(
  { label, error, hint, id, className, containerClassName, rows = 4, brutal = false, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || props.name || autoId
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className={cn('flex flex-col gap-1.5 text-start', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className={cn('text-sm text-clay-ink', brutal ? 'font-bold' : 'font-medium')}
        >
          {label}
        </label>
      )}
      <div
        className={cn(
          'transition',
          brutal
            ? 'border-2 border-clay-ink bg-white focus-within:shadow-[_-4px_4px_0_0_var(--color-clay-secondary)]'
            : cn('surface-inset rounded-clay-md', focusWithin),
          error && 'outline-2 outline-danger/60',
        )}
      >
        <textarea
          id={inputId}
          ref={ref}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full resize-y bg-transparent px-4 py-3 text-sm text-clay-ink outline-none placeholder:text-clay-subtle',
            !brutal && 'rounded-clay-md',
            className,
          )}
          {...props}
        />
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
