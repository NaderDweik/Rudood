import { useId } from 'react'
import * as Switch from '@radix-ui/react-switch'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'

/**
 * Clay switch. Direction-aware: the thumb slides toward the reading
 * direction's end in both LTR and RTL.
 */
export function ClayToggle({
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  label,
  id,
  className,
  'aria-label': ariaLabel,
}) {
  const autoId = useId()
  const switchId = id || autoId

  const control = (
    <Switch.Root
      id={switchId}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        'surface-inset relative h-7 w-12 shrink-0 rounded-full transition-colors',
        'data-[state=checked]:[background:var(--color-clay-accent)]',
        'disabled:cursor-not-allowed disabled:opacity-60',
        focusRing,
        className,
      )}
    >
      <Switch.Thumb
        className={cn(
          'block h-5 w-5 translate-x-1 rounded-full bg-white shadow-clay-sm transition-transform will-change-transform',
          'ltr:data-[state=checked]:translate-x-6 rtl:-translate-x-1 rtl:data-[state=checked]:-translate-x-6',
        )}
      />
    </Switch.Root>
  )

  if (!label) return control

  return (
    <label
      htmlFor={switchId}
      className="flex w-full min-w-0 cursor-pointer items-start gap-3"
    >
      {control}
      <span className="min-w-0 flex-1 text-start text-sm font-medium leading-snug text-clay-ink">
        {label}
      </span>
    </label>
  )
}
