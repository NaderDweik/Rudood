import * as Tooltip from '@radix-ui/react-tooltip'
import { cn } from '../../lib/cn'

/** Wrap the whole app in <TooltipRoot> once (see App). */
export function TooltipRoot({ children, delayDuration = 300 }) {
  return (
    <Tooltip.Provider delayDuration={delayDuration} skipDelayDuration={200}>
      {children}
    </Tooltip.Provider>
  )
}

export function ClayTooltip({ content, children, side = 'top', sideOffset = 6, className }) {
  if (!content) return children
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side={side}
          sideOffset={sideOffset}
          className={cn(
            'z-50 rounded-clay-sm bg-clay-ink px-2.5 py-1.5 text-xs font-medium text-clay-surface shadow-clay-sm',
            className,
          )}
          style={{ animation: 'clay-fade-in 0.12s ease' }}
        >
          {content}
          <Tooltip.Arrow className="fill-clay-ink" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
