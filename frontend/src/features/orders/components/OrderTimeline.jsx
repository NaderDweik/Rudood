import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { TIMELINE_STEP_KEYS } from '../constants'
import { formatOrderTime } from '../utils/format'
import { expectedTimelineKeys } from '../utils/timeline'

function TimelineNode({ done, isCurrent }) {
  return (
    <span
      className={cn(
        'relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-clay-ink',
        done || isCurrent ? 'bg-clay-accent text-white' : 'bg-white text-clay-subtle',
      )}
    >
      {done ? (
        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
      ) : isCurrent ? (
        <span className="h-2 w-2 rounded-full bg-white" />
      ) : null}
    </span>
  )
}

export function OrderTimeline({ order }) {
  const { t, i18n } = useTranslation()

  if (!order) return null

  const recorded = new Map((order.timeline ?? []).map((s) => [s.step, s]))
  const keys = expectedTimelineKeys(order)
  const currentIdx = keys.findIndex((k) => !recorded.get(k))

  if (order.status === 'cancelled' && !keys.includes('cancelled')) {
    keys.push('cancelled')
  }

  return (
    <section className="border-2 border-clay-ink bg-white p-5 shadow-clay-sm">
      <h4 className="mb-5 font-display text-lg font-black text-clay-ink">
        {t('orders.sections.timeline')}
      </h4>

      <ol className="flex flex-col gap-0 lg:hidden">
        {keys.map((stepKey, idx) => {
          const entry = recorded.get(stepKey)
          const done = Boolean(entry)
          const isCurrent = idx === currentIdx
          const isLast = idx === keys.length - 1
          const labelKey = TIMELINE_STEP_KEYS[stepKey] ?? stepKey

          return (
            <li key={stepKey} className="relative flex gap-3 pb-4 last:pb-0">
              <div className="relative flex flex-col items-center">
                <TimelineNode done={done} isCurrent={isCurrent} />
                {!isLast ? (
                  <span
                    className={cn(
                      'absolute top-6 bottom-0 w-0.5',
                      done || isCurrent ? 'bg-clay-accent' : 'bg-clay-border',
                    )}
                    aria-hidden
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <p
                  className={cn(
                    'text-sm font-bold leading-snug',
                    done || isCurrent ? 'text-clay-ink' : 'text-clay-muted',
                  )}
                >
                  {t(`orders.timeline.${labelKey}`)}
                </p>
                {entry?.at ? (
                  <p className="mt-0.5 text-[0.65rem] text-clay-subtle">
                    {formatOrderTime(entry.at, i18n.language)}
                  </p>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>

      <div className="hidden overflow-x-auto pb-1 lg:block">
        <ol className="flex min-w-full">
          {keys.map((stepKey, idx) => {
            const entry = recorded.get(stepKey)
            const done = Boolean(entry)
            const isCurrent = idx === currentIdx
            const isLast = idx === keys.length - 1
            const labelKey = TIMELINE_STEP_KEYS[stepKey] ?? stepKey

            return (
              <li
                key={stepKey}
                className="relative flex min-w-[5.5rem] flex-1 flex-col items-center px-1 text-center"
              >
                {!isLast && (
                  <span
                    className={cn(
                      'absolute top-3 start-1/2 z-0 h-0.5 w-full',
                      done || isCurrent ? 'bg-clay-accent' : 'bg-clay-border',
                    )}
                    aria-hidden
                  />
                )}

                <TimelineNode done={done} isCurrent={isCurrent} />

                <div className="mt-2.5 w-full min-w-0">
                  <p
                    className={cn(
                      'text-xs font-bold leading-snug',
                      done || isCurrent ? 'text-clay-ink' : 'text-clay-muted',
                    )}
                  >
                    {t(`orders.timeline.${labelKey}`)}
                  </p>
                  {entry?.at && (
                    <p className="mt-0.5 text-[0.65rem] text-clay-subtle">
                      {formatOrderTime(entry.at, i18n.language)}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
