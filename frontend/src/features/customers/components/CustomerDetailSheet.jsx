import * as Dialog from '@radix-ui/react-dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'

/**
 * End-side slide-over for customer profile (notes / tags / orders).
 */
export function CustomerDetailSheet({ open, onOpenChange, title, children }) {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.dir() === 'rtl'

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 bg-clay-ink/30 backdrop-blur-sm"
          style={{ animation: 'clay-fade-in 0.2s ease' }}
        />
        <Dialog.Content
          className={cn(
            'fixed inset-y-0 end-0 z-50 flex w-full max-w-lg flex-col',
            'border-s-2 border-clay-ink bg-white shadow-clay-panel',
            focusRing,
          )}
          style={{
            animation: `${isRtl ? 'clay-slide-in-end-rtl' : 'clay-slide-in-end'} 0.25s ease`,
          }}
        >
          <header className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-clay-ink px-4 py-3">
            {title ? (
              <Dialog.Title className="truncate font-display text-lg font-black text-clay-ink">
                {title}
              </Dialog.Title>
            ) : (
              <VisuallyHidden asChild>
                <Dialog.Title>{t('customers.viewProfile')}</Dialog.Title>
              </VisuallyHidden>
            )}
            <Dialog.Close
              className={cn(
                'inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-clay-ink bg-white text-clay-muted shadow-clay-icon transition hover:text-clay-ink',
                focusRing,
              )}
              aria-label={t('common.close')}
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
