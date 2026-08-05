import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'
import { ClayDropdown } from '../ui/ClayDropdown'

/**
 * Compact secondary filter — matches FilterChip height, border, and fill.
 */
export function FilterMenu({
  label,
  value,
  options,
  onChange,
  activeValues,
  className,
  fullWidth = false,
}) {
  const current = options.find((o) => o.value === value)
  const isActive = activeValues
    ? activeValues.includes(value)
    : Boolean(current) && options[0]?.value !== value
  const triggerText =
    current && options[0]?.value !== value ? current.label : label

  return (
    <ClayDropdown
      align="start"
      trigger={
        <button
          type="button"
          className={cn(
            'inline-flex h-8 items-center gap-1.5 truncate rounded-clay-md border-2 border-clay-ink px-2.5 text-sm font-medium leading-none transition',
            focusRing,
            fullWidth ? 'w-full justify-between' : 'shrink-0',
            isActive
              ? 'bg-clay-secondary-soft text-clay-secondary-strong'
              : 'bg-clay-raised text-clay-muted hover:bg-clay-surface hover:text-clay-ink',
            className,
          )}
        >
          <span className="min-w-0 truncate">{triggerText}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" strokeWidth={2} />
        </button>
      }
    >
      <ClayDropdown.Label>{label}</ClayDropdown.Label>
      {options.map((opt) => (
        <ClayDropdown.Item key={opt.value} onSelect={() => onChange(opt.value)}>
          <span className="flex-1">{opt.label}</span>
          {opt.value === value && <Check className="h-3.5 w-3.5 shrink-0" />}
        </ClayDropdown.Item>
      ))}
    </ClayDropdown>
  )
}
