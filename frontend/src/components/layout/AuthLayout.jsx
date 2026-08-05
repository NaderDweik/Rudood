import { useTranslation } from 'react-i18next'
import { LanguageToggle } from './LanguageToggle'

/**
 * Stitch auth shell — cream canvas, floating shapes, ink card + pink badge.
 * @see https://stitch.withgoogle.com/projects/10264975690289225009?node-id=803bb23773eb4701ab190b040c2687bf
 */
export default function AuthLayout({ title, subtitle, children, footer }) {
  const { t } = useTranslation()

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-hidden bg-clay-bg px-4 py-20 sm:min-h-screen sm:px-6 sm:py-10">
      {/* Decorative shapes */}
      <div
        className="pointer-events-none absolute -start-8 -top-8 h-36 w-36 rounded-full border-[3px] border-clay-ink bg-clay-secondary sm:h-44 sm:w-44"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-10 -end-6 h-28 w-40 rotate-12 border-[3px] border-clay-ink bg-[#72fe7f] sm:h-36 sm:w-52"
        aria-hidden
      />

      <div className="absolute end-4 top-4 z-20">
        <LanguageToggle />
      </div>

      <div className="relative z-10 w-full max-w-[26rem]">
        {/* Pink brand sticker */}
        <div
          className="absolute -top-3 end-4 z-20 rotate-6 border-2 border-clay-ink bg-clay-accent px-3 py-1 shadow-clay-icon sm:end-6"
          aria-hidden
        >
          <span className="font-display text-xs font-black tracking-wide text-white uppercase">
            {t('brand.latin')}
          </span>
        </div>

        <div className="border-[3px] border-clay-ink bg-white px-6 py-8 shadow-[6px_6px_0_0_var(--color-clay-ink)] sm:px-8 sm:py-10">
          <header className="mb-8 text-start">
            <p className="font-arabic text-2xl font-black leading-none text-clay-ink">
              {t('brand.name')}
            </p>
            <h1 className="mt-3 font-display text-3xl font-black leading-tight text-clay-accent sm:text-4xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-2 text-sm text-clay-muted sm:text-base">{subtitle}</p>
            ) : null}
          </header>

          {children}

          {footer ? (
            <>
              <div className="my-6 h-0.5 w-full bg-clay-ink" aria-hidden />
              <div className="text-center">{footer}</div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
