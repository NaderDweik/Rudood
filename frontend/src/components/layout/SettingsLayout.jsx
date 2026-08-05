import { NavLink } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'

/**
 * Stitch settings shell — pale active tab + pink start edge, ink card nav.
 */
export function SettingsLayout({ title, subtitle, items = [], children }) {
  const { i18n } = useTranslation()
  const isRtl = i18n.dir() === 'rtl'

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-clay-bg">
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-6">
          {(title || subtitle) && (
            <header className="shrink-0">
              {title ? (
                <h1 className="font-display text-[2rem] font-black leading-tight text-clay-ink sm:text-[32px]">
                  {title}
                </h1>
              ) : null}
              {subtitle ? (
                <p className="mt-2 text-sm text-clay-muted sm:text-base">{subtitle}</p>
              ) : null}
            </header>
          )}

          <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row lg:gap-8">
            <nav
              className="flex w-full shrink-0 flex-row overflow-x-auto border-2 border-clay-ink bg-white py-0 shadow-clay-sm lg:w-64 lg:flex-col lg:overflow-visible lg:py-2"
              aria-label={title}
            >
              {items.map(({ to, label, end }, index) => (
                <div key={to} className="flex shrink-0 lg:block">
                  {index > 0 ? (
                    <div className="h-full w-0.5 bg-clay-ink lg:h-0.5 lg:w-full" aria-hidden />
                  ) : null}
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-11 items-center justify-between gap-3 whitespace-nowrap border-b-4 border-s-0 px-4 py-3 text-sm transition lg:border-b-0 lg:border-s-4 lg:px-6 lg:py-4',
                        isActive
                          ? 'border-b-clay-accent bg-clay-bg font-bold text-clay-ink lg:border-b-transparent lg:border-s-clay-accent'
                          : 'border-b-transparent font-medium text-clay-muted hover:bg-clay-sunken lg:border-s-transparent',
                        focusRing,
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="min-w-0 flex-1 truncate text-start">{label}</span>
                        {isActive ? (
                          <ChevronLeft
                            className={cn(
                              'hidden h-[18px] w-[18px] shrink-0 lg:block',
                              !isRtl && 'rotate-180',
                            )}
                            strokeWidth={2.25}
                            aria-hidden
                          />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                </div>
              ))}
            </nav>

            <div className="min-h-0 min-w-0 flex-1">{children}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
