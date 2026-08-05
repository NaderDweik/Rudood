import * as Tabs from '@radix-ui/react-tabs'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'
import { useLanguage } from '../../i18n/useLanguage'

/**
 * items: [{ value, label, icon? }]
 * Controlled via `value`/`onValueChange` or uncontrolled via `defaultValue`.
 * Renders only the tab bar — pair with <ClayTabs.Panel> or use children.
 */
export function ClayTabs({ items, value, defaultValue, onValueChange, className, children }) {
  const { dir } = useLanguage()
  return (
    <Tabs.Root
      dir={dir}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      className={className}
    >
      <Tabs.List className="surface-inset inline-flex gap-1 rounded-clay-md p-1">
        {items.map((item) => (
          <Tabs.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              'inline-flex items-center gap-2 rounded-clay-sm px-3 py-1.5 text-sm font-medium text-clay-muted transition',
              'hover:text-clay-ink',
              'data-[state=active]:bg-clay-raised data-[state=active]:text-clay-ink data-[state=active]:shadow-clay-sm',
              focusRing,
            )}
          >
            {item.icon}
            {item.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {children}
    </Tabs.Root>
  )
}

ClayTabs.Panel = function ClayTabsPanel({ value, className, children }) {
  return (
    <Tabs.Content value={value} className={cn('outline-none', className)}>
      {children}
    </Tabs.Content>
  )
}
