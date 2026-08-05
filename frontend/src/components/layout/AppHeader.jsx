import { useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Bell, Menu, Plus, Search, Store } from 'lucide-react'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'
import { LanguageToggle } from './LanguageToggle'
import { primaryNav } from './navConfig'
import {
  getShellSnapshot,
  subscribeShellChrome,
} from './shellChromeBridge'

function pageKeyFromPath(pathname) {
  const match = primaryNav.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  )
  return match?.key ?? 'inbox'
}

function HeaderCta({ label, onClick, tone = 'secondary' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-11 items-center gap-2 border-2 border-clay-ink px-3 font-bold text-clay-ink shadow-clay-icon sm:h-12 sm:px-4',
        'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
        'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
        tone === 'accent' ? 'bg-clay-accent' : 'bg-clay-secondary',
        focusRing,
      )}
    >
      <Plus className="h-5 w-5" strokeWidth={2.5} />
      <span className="hidden lg:inline">{label}</span>
    </button>
  )
}

/**
 * Shared Stitch app header — identical on every portal page.
 * Always: brand/page · search · lang · notify · New order · New product.
 */
export default function AppHeader({ onMenuClick }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const pageKey = pageKeyFromPath(pathname)
  const shell = useSyncExternalStore(
    subscribeShellChrome,
    getShellSnapshot,
    getShellSnapshot,
  )

  const openCreateProduct = () => {
    if (typeof shell.createProduct === 'function') {
      shell.createProduct()
      return
    }
    navigate('/catalog', { state: { openCreate: true } })
  }

  const openCreateOrder = () => {
    if (typeof shell.createOrder === 'function') {
      shell.createOrder()
      return
    }
    navigate('/orders', { state: { openCreate: true } })
  }

  const searchLive = typeof shell.onSearchChange === 'function'

  return (
    <header className="sticky top-0 z-40 flex min-h-16 w-full shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-clay-ink bg-clay-bg px-3 py-2 sm:h-20 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-0 lg:px-10">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className={cn(
            'inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-clay-ink bg-white shadow-clay-icon lg:hidden',
            focusRing,
          )}
          aria-label={t('nav.toggle')}
        >
          <Menu className="h-5 w-5" strokeWidth={2.25} />
        </button>
        <Store
          className="hidden h-8 w-8 shrink-0 text-clay-accent-strong sm:block"
          strokeWidth={1.75}
          aria-hidden
        />
        <h1 className="min-w-0 truncate font-display text-base font-black text-clay-ink sm:text-2xl">
          <span className="hidden text-clay-ink sm:inline">{t('brand.latin')}</span>
          <span className="mx-1.5 hidden text-clay-ink sm:inline" aria-hidden>
            /
          </span>
          <span>{t(`nav.${pageKey}`)}</span>
        </h1>
      </div>

      <div
        className={cn(
          'order-3 mx-0 min-w-0 basis-full sm:order-none sm:mx-1 sm:block sm:max-w-md sm:flex-1 sm:basis-auto lg:mx-4',
          searchLive ? 'block' : 'hidden',
        )}
      >
        <div className="relative flex items-center border-2 border-clay-ink bg-white shadow-clay-icon transition-shadow focus-within:shadow-clay-sm">
          <Search
            className="pointer-events-none absolute start-3 h-5 w-5 text-clay-ink/70"
            strokeWidth={1.75}
            aria-hidden
          />
          {searchLive ? (
            <input
              type="search"
              value={shell.search ?? ''}
              onChange={(e) => shell.onSearchChange?.(e.target.value)}
              placeholder={t('topbar.search')}
              aria-label={t('topbar.search')}
              className={cn(
                'w-full border-none bg-transparent py-2.5 pe-4 ps-10 text-sm font-medium text-clay-ink',
                'placeholder:text-clay-ink/50 focus:outline-none focus:ring-0',
              )}
            />
          ) : (
            <input
              type="search"
              value=""
              readOnly
              placeholder={t('topbar.search')}
              aria-label={t('topbar.search')}
              className={cn(
                'w-full cursor-default border-none bg-transparent py-2.5 pe-4 ps-10 text-sm font-medium text-clay-ink',
                'placeholder:text-clay-ink/50 focus:outline-none focus:ring-0',
              )}
            />
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden sm:block">
          <LanguageToggle />
        </div>
        <button
          type="button"
          aria-label={t('topbar.notifications')}
          className={cn(
            'relative hidden h-12 w-12 items-center justify-center border-2 border-clay-ink bg-white shadow-clay-icon transition md:flex',
            'hover:-translate-x-px hover:-translate-y-px hover:shadow-clay-sm',
            'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
            focusRing,
          )}
        >
          <Bell className="h-5 w-5" strokeWidth={1.75} />
          <span className="absolute end-2.5 top-2.5 h-2 w-2 rounded-full bg-danger" />
        </button>

        <HeaderCta
          label={t('orders.createOrder')}
          onClick={openCreateOrder}
          tone="accent"
        />
        <HeaderCta
          label={t('catalog.addProduct')}
          onClick={openCreateProduct}
          tone="secondary"
        />
      </div>
    </header>
  )
}
