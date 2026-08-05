import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'
import { focusRing } from '../../lib/styles'

/**
 * Two/three-column workspace used by Inbox and Orders:
 *   <SplitPanel list={<List/>} detail={<Thread/>} aside={<Context/>} />
 * Columns are direction-agnostic (flex + logical borders) so RTL mirrors
 * automatically. On small screens callers control which pane shows via
 * `showDetail` (stack navigation comes in the responsive sprint).
 */
export function SplitPanel({
  list,
  detail,
  aside,
  listWidth = 'lg:w-80',
  className,
  showDetail = false,
  onBack,
  backLabel,
}) {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.dir() === 'rtl'

  return (
    <div className={cn('flex min-h-0 flex-1 overflow-hidden', className)}>
      <div
        className={cn(
          'h-full min-h-0 w-full shrink-0 flex-col overflow-hidden border-e-0 border-clay-ink lg:flex lg:border-e-2',
          showDetail ? 'hidden' : 'flex',
          listWidth,
        )}
      >
        {list}
      </div>
      <div
        className={cn(
          'h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex',
          showDetail ? 'flex' : 'hidden',
        )}
      >
        {onBack ? (
          <div className="shrink-0 border-b-2 border-clay-ink bg-white p-2 lg:hidden">
            <button
              type="button"
              onClick={onBack}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 px-2 text-sm font-bold text-clay-ink',
                focusRing,
              )}
            >
              <ArrowRight
                className={cn('h-5 w-5', !isRtl && 'rotate-180')}
                strokeWidth={2.25}
              />
              {backLabel || t('common.back')}
            </button>
          </div>
        ) : null}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{detail}</div>
      </div>
      {aside && (
        <div className="hidden h-full min-h-0 w-72 shrink-0 flex-col overflow-hidden border-s border-clay-border xl:flex">
          {aside}
        </div>
      )}
    </div>
  )
}
