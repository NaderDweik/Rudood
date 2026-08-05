import { useCallback, useMemo, useRef, useState } from 'react'
import * as Toast from '@radix-ui/react-toast'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'
import { ToastContext } from './toast-context'

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}
const ACCENT = {
  success: 'text-success',
  error: 'text-danger',
  warning: 'text-warning',
  info: 'text-info',
}

function normalize(opts) {
  return typeof opts === 'string' ? { title: opts } : opts
}

export function ToastProvider({ children, duration = 4000 }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const toast = useCallback((opts) => {
    const id = ++idRef.current
    setToasts((list) => [...list, { id, variant: 'info', ...normalize(opts) }])
    return id
  }, [])

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const api = useMemo(
    () => ({
      toast,
      dismiss,
      success: (o) => toast({ ...normalize(o), variant: 'success' }),
      error: (o) => toast({ ...normalize(o), variant: 'error' }),
      warning: (o) => toast({ ...normalize(o), variant: 'warning' }),
      info: (o) => toast({ ...normalize(o), variant: 'info' }),
    }),
    [toast, dismiss],
  )

  return (
    <ToastContext.Provider value={api}>
      <Toast.Provider duration={duration} swipeDirection="right">
        {children}
        {toasts.map((t) => {
          const Icon = ICONS[t.variant]
          return (
            <Toast.Root
              key={t.id}
              duration={t.duration}
              onOpenChange={(open) => {
                if (!open) dismiss(t.id)
              }}
              className={cn(
                'surface-raised flex items-start gap-3 rounded-clay-md p-4 text-start',
                'data-[swipe=end]:opacity-0',
              )}
              style={{ animation: 'clay-fade-in 0.15s ease' }}
            >
              <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', ACCENT[t.variant])} strokeWidth={2} />
              <div className="flex-1">
                <Toast.Title className="text-sm font-semibold text-clay-ink">{t.title}</Toast.Title>
                {t.description && (
                  <Toast.Description className="mt-0.5 text-xs text-clay-muted">
                    {t.description}
                  </Toast.Description>
                )}
              </div>
              <Toast.Close
                className={cn('shrink-0 text-clay-subtle transition hover:text-clay-ink', focusRing)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Toast.Close>
            </Toast.Root>
          )
        })}
        <Toast.Viewport className="fixed bottom-0 end-0 z-[60] m-4 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 outline-none" />
      </Toast.Provider>
    </ToastContext.Provider>
  )
}
