import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { cn } from '../../lib/cn'

export function ClayDropdown({ trigger, children, align = 'end', sideOffset = 8, className }) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger asChild>{trigger}</Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          align={align}
          sideOffset={sideOffset}
          className={cn(
            'surface-raised z-50 max-h-[calc(100dvh-1rem)] min-w-48 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-clay-md p-1.5 text-start',
            className,
          )}
          style={{ animation: 'clay-fade-in 0.12s ease' }}
        >
          {children}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

ClayDropdown.Item = function ClayDropdownItem({ children, icon, danger, className, ...props }) {
  return (
    <Dropdown.Item
      className={cn(
        'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-clay-sm px-3 py-2 text-sm outline-none transition lg:min-h-0',
        'data-[highlighted]:bg-white/50',
        danger ? 'text-danger' : 'text-clay-ink',
        className,
      )}
      {...props}
    >
      {icon && <span className="text-clay-subtle">{icon}</span>}
      {children}
    </Dropdown.Item>
  )
}

ClayDropdown.Label = function ClayDropdownLabel({ children, className }) {
  return (
    <Dropdown.Label className={cn('px-3 py-1.5 text-xs font-medium text-clay-subtle', className)}>
      {children}
    </Dropdown.Label>
  )
}

ClayDropdown.Separator = function ClayDropdownSeparator({ className }) {
  return <Dropdown.Separator className={cn('my-1 h-px bg-clay-shadow/30', className)} />
}
