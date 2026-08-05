import * as Dialog from '@radix-ui/react-dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'

const WIDTHS = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  '2xl': 'max-w-3xl',
  '3xl': 'max-w-4xl',
}

export function ClayModal({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  size = 'md',
  showClose = true,
  className,
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 bg-clay-ink/30 backdrop-blur-sm"
          style={{ animation: 'clay-fade-in 0.2s ease' }}
        />
        <Dialog.Content
          className={cn(
            'surface-raised fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-clay-xl p-4 text-start sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100vw-2rem)] sm:p-6',
            WIDTHS[size],
            focusRing,
            className,
          )}
          style={{ animation: 'clay-scale-in 0.2s ease' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              {title ? (
                <Dialog.Title className="text-lg font-semibold text-clay-ink">{title}</Dialog.Title>
              ) : (
                <VisuallyHidden asChild>
                  <Dialog.Title>Dialog</Dialog.Title>
                </VisuallyHidden>
              )}
              {description && (
                <Dialog.Description className="text-sm text-clay-muted">
                  {description}
                </Dialog.Description>
              )}
            </div>
            {showClose && (
              <Dialog.Close
                className={cn(
                  'surface-icon inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-clay-sm text-clay-muted transition hover:text-clay-ink',
                  focusRing,
                )}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Dialog.Close>
            )}
          </div>
          {children && <div className="mt-4">{children}</div>}
          {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
