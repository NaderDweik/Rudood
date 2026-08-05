import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'

const SIZES = {
  sm: { outer: 'lg:w-64', inner: 'lg:w-64 lg:min-w-64' },
  md: { outer: 'lg:w-80', inner: 'lg:w-80 lg:min-w-80' },
  lg: { outer: 'lg:w-[22rem]', inner: 'lg:w-[22rem] lg:min-w-[22rem]' },
}

/**
 * Push drawer — sits inline and resizes sibling content instead of overlaying it.
 * Parent should be `flex` with the main pane in `flex-1 min-w-0`.
 *
 * Pass `showClose={false}` when another control already toggles the drawer
 * (e.g. Inbox thread header arrow).
 */
export function ClayDrawer({
  open,
  onOpenChange,
  title,
  children,
  side = 'end',
  size = 'md',
  showClose = true,
  className,
}) {
  const { t } = useTranslation()
  const { outer, inner } = SIZES[size] ?? SIZES.md
  const isStart = side === 'start'
  const showHeader = Boolean(title) && showClose
  const panelRef = useRef(null)
  const isMobile = window.matchMedia('(max-width: 1023px)').matches

  useEffect(() => {
    if (!open || !isMobile) return undefined
    const previousFocus = document.activeElement
    const panel = panelRef.current
    const focusable = panel?.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    focusable?.[0]?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onOpenChange?.(false)
        return
      }
      if (event.key !== 'Tab' || !focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [isMobile, onOpenChange, open])

  return (
    <>
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-clay-ink/35 lg:hidden"
          onClick={() => onOpenChange?.(false)}
          aria-label={t('common.close')}
        />
      ) : null}
      <aside
        ref={panelRef}
        aria-hidden={!open}
        role={isMobile && open ? 'dialog' : undefined}
        aria-modal={isMobile && open ? true : undefined}
        className={cn(
          'h-full min-h-0 shrink-0 flex-col overflow-hidden transition-[width] duration-300 ease-out',
          'fixed inset-y-0 end-0 z-50 max-w-[calc(100vw-1rem)] lg:static lg:z-auto lg:max-w-none',
          isStart ? 'border-e-2 border-clay-ink' : 'border-s-2 border-clay-ink',
          open ? cn('flex w-[22rem]', outer) : 'hidden w-0 border-transparent lg:flex',
          className,
        )}
      >
      <div
        className={cn(
          'flex h-full w-full min-w-0 flex-col bg-white transition-opacity duration-200',
          'lg:w-auto',
          inner,
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        {showHeader ? (
          <header className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-clay-ink px-4 py-3">
            <h2 className="truncate font-display text-sm font-black text-clay-ink">{title}</h2>
            <button
              type="button"
              onClick={() => onOpenChange?.(false)}
              className={cn(
                'inline-flex h-8 w-8 shrink-0 items-center justify-center border-2 border-clay-ink bg-white text-clay-ink shadow-clay-icon transition hover:bg-clay-sunken',
                focusRing,
              )}
              aria-label={t('common.close')}
            >
              <X className="h-4 w-4" />
            </button>
          </header>
        ) : null}
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
      </aside>
    </>
  )
}
