import { useEffect, useRef } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LogOut, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'
import { useAuth } from '../../features/auth/authContext'
import { primaryNav } from './navConfig'
import { LanguageToggle } from './LanguageToggle'

function NavItem({ item, onNavigate }) {
  const { t } = useTranslation()
  const Icon = item.icon
  const label = t(`nav.${item.key}`)

  return (
    <li className="list-none">
      <NavLink
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            'clay-nav flex items-center gap-4 px-4 py-4 text-sm font-bold transition-all',
            isActive ? 'clay-nav-active' : 'text-clay-muted',
          )
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              className="h-5 w-5 shrink-0"
              strokeWidth={isActive ? 2.25 : 1.75}
              aria-hidden
            />
            <span className="truncate">{label}</span>
          </>
        )}
      </NavLink>
    </li>
  )
}

/**
 * Stitch-style side nav — sharp ink borders, hard-shadow active sticker, plan badge + logout.
 */
export default function Sidebar({ mobile = false, open = false, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const panelRef = useRef(null)

  useEffect(() => {
    if (!mobile || !open) return undefined
    const previousFocus = document.activeElement
    const panel = panelRef.current
    const focusable = panel?.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    focusable?.[0]?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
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
  }, [mobile, onClose, open])

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  const sidebar = (
    <aside
      ref={panelRef}
      aria-label={t('nav.toggle')}
      role={mobile ? 'dialog' : undefined}
      aria-modal={mobile ? true : undefined}
      className={cn(
        'w-72 shrink-0 flex-col gap-2 border-e-2 border-clay-ink bg-clay-bg p-6',
        mobile
          ? 'fixed inset-y-0 start-0 z-[60] flex max-w-[calc(100vw-3rem)] lg:hidden'
          : 'hidden lg:flex',
      )}
    >
      {mobile ? (
        <div className="mb-3 flex items-center justify-between border-b-2 border-clay-ink pb-4">
          <span className="font-display text-xl font-black text-clay-ink">{t('brand.latin')}</span>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'inline-flex h-11 w-11 items-center justify-center border-2 border-clay-ink bg-white shadow-clay-icon',
              focusRing,
            )}
            aria-label={t('nav.close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      ) : null}

      <nav className="flex min-h-0 flex-1 flex-col">
        <ul className="flex flex-col gap-2">
          {primaryNav.map((item) => (
            <NavItem key={item.to} item={item} onNavigate={mobile ? onClose : undefined} />
          ))}
        </ul>
      </nav>

      <div className="mt-auto space-y-3 border-t-2 border-clay-ink/10 pt-6">
        {mobile ? <LanguageToggle /> : null}
        <div className="flex flex-col gap-2 border-2 border-dashed border-clay-ink bg-clay-accent-soft/40 p-4">
          <p className="text-sm font-bold text-clay-ink/70">{t('nav.planLabel')}</p>
          <p className="font-black text-clay-accent-strong">{t('nav.planPro')}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            'flex w-full items-center justify-center gap-2 border-2 border-clay-ink bg-white px-4 py-3 text-sm font-black text-clay-ink shadow-clay-icon transition',
            'hover:translate-x-px hover:translate-y-px hover:shadow-none hover:bg-danger-soft hover:text-danger',
            focusRing,
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          {t('nav.signOut')}
        </button>
      </div>
    </aside>
  )

  if (!mobile) return sidebar

  return (
    <>
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-50 bg-clay-ink/45 lg:hidden"
          onClick={onClose}
          aria-label={t('nav.close')}
        />
      ) : null}
      {open ? sidebar : null}
    </>
  )
}
