import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { focusWithin } from '../../lib/styles'

/**
 * Native <select> styled as a clay inset. Native is intentional: it gives
 * correct mobile pickers and RTL behavior for free. `options` is
 * [{ value, label }] or you can pass <option> children directly.
 */
export const ClaySelect = forwardRef(function ClaySelect(
  {
    label,
    error,
    hint,
    id,
    className,
    containerClassName,
    options,
    placeholder,
    children,
    brutal = false,
    ...props
  },
  ref,
) {
  const autoId = useId()
  const inputId = id || props.name || autoId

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
          'relative flex items-center transition',
          brutal
            ? 'border-2 border-clay-ink bg-white focus-within:shadow-[_-4px_4px_0_0_var(--color-clay-secondary)]'
            : cn('surface-inset rounded-clay-md', focusWithin),
          error && 'outline-2 outline-danger/60',
        )}
      >
        <select
          id={inputId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          className={cn(
            'w-full appearance-none bg-transparent px-4 py-3 pe-10 text-sm text-clay-ink outline-none',
            !brutal && 'rounded-clay-md',
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options
            ? options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute end-3 h-4 w-4 text-clay-ink"
          strokeWidth={2}
        />
      </div>
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="text-xs text-clay-muted">{hint}</p>
      ) : null}
    </div>
  )
})
