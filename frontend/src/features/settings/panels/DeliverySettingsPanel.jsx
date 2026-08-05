import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Pencil, Plus, Truck } from 'lucide-react'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { useToast } from '../../../components/ui/toast-context'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { SETTINGS_SECTIONS } from '../constants'

function FeeField({ value, onChange, currency, disabled, className }) {
  return (
    <div
      className={cn(
        'inline-flex min-w-[7.5rem] items-stretch border-2 border-clay-ink bg-white',
        'focus-within:shadow-[_-4px_4px_0_0_var(--color-clay-secondary)]',
        className,
      )}
    >
      <input
        type="number"
        min="0"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full min-w-0 bg-transparent px-3 py-2 text-sm font-bold text-clay-ink outline-none disabled:opacity-50"
      />
      <span className="flex items-center border-s-2 border-clay-ink bg-clay-sunken px-2.5 text-xs font-bold text-clay-muted">
        {currency}
      </span>
    </div>
  )
}

const emptyForm = () => ({
  zones: [],
  freeShipping: { enabled: false, threshold: 0 },
})

export default function DeliverySettingsPanel() {
  const { t } = useTranslation()
  const { settings, saveSection, saving } = useOutletContext()
  const toast = useToast()
  const currency = t('common.currency')

  const [form, setForm] = useState(() => settings?.delivery ?? emptyForm())
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    if (settings?.delivery) setForm(structuredClone(settings.delivery))
  }, [settings?.delivery])

  const zones = form.zones ?? []
  const freeShipping = form.freeShipping ?? { enabled: false, threshold: 0 }

  const updateZone = (id, field, value) => {
    setForm((prev) => ({
      ...prev,
      zones: prev.zones.map((z) => (z.id === id ? { ...z, [field]: value } : z)),
    }))
  }

  const addZone = () => {
    const id = `dz-${Date.now()}`
    setForm((prev) => ({
      ...prev,
      zones: [
        ...prev.zones,
        {
          id,
          name: t('settings.delivery.newZoneName'),
          scope: '',
          fee: 0,
          tone: 'mint',
        },
      ],
    }))
    setEditingId(id)
  }

  const handleCancel = () => {
    if (settings?.delivery) setForm(structuredClone(settings.delivery))
    setEditingId(null)
  }

  const handleSave = async () => {
    await saveSection(SETTINGS_SECTIONS.DELIVERY, form)
    setEditingId(null)
    toast.success(t('settings.saved'))
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h3 className="font-display text-xl font-bold text-clay-ink sm:text-2xl">
          {t('settings.delivery.cardTitle')}
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-clay-muted sm:text-base">
          {t('settings.delivery.cardSubtitle')}
        </p>
      </header>

      {/* Zones table */}
      <section className="overflow-hidden border-2 border-clay-ink bg-white shadow-clay-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-clay-ink bg-clay-bg px-4 py-3 sm:px-5">
          <h4 className="text-base font-bold text-clay-ink sm:text-lg">
            {t('settings.delivery.zonesTitle')}
          </h4>
          <button
            type="button"
            onClick={addZone}
            className={cn(
              'inline-flex items-center gap-1.5 border-2 border-clay-ink bg-clay-secondary px-3 py-1.5 text-sm font-bold text-clay-ink shadow-clay-icon',
              'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-clay-sm',
              'active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
              focusRing,
            )}
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden />
            {t('settings.delivery.addZone')}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-start">
            <thead>
              <tr className="border-b-2 border-clay-ink text-xs font-bold uppercase tracking-wide text-clay-muted sm:text-sm sm:normal-case sm:tracking-normal">
                <th className="px-4 py-3 font-bold text-clay-ink sm:px-5">
                  {t('settings.delivery.colZone')}
                </th>
                <th className="px-4 py-3 font-bold text-clay-ink sm:px-5">
                  {t('settings.delivery.colScope')}
                </th>
                <th className="px-4 py-3 font-bold text-clay-ink sm:px-5">
                  {t('settings.delivery.colFee')}
                </th>
                <th className="px-4 py-3 text-end font-bold text-clay-ink sm:px-5">
                  {t('settings.delivery.colActions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {zones.map((zone) => {
                const editing = editingId === zone.id
                return (
                  <tr key={zone.id} className="border-b-2 border-clay-ink last:border-b-0">
                    <td className="px-4 py-4 sm:px-5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'h-3 w-3 shrink-0 rounded-full border-2 border-clay-ink',
                            zone.tone === 'pink' ? 'bg-clay-accent' : 'bg-[#4ade80]',
                          )}
                          aria-hidden
                        />
                        {editing ? (
                          <input
                            value={zone.name}
                            onChange={(e) => updateZone(zone.id, 'name', e.target.value)}
                            className="w-full border-2 border-clay-ink bg-white px-2 py-1 text-sm font-bold text-clay-ink outline-none"
                          />
                        ) : (
                          <span className="font-bold text-clay-ink">{zone.name}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-clay-muted sm:px-5">
                      {editing ? (
                        <input
                          value={zone.scope}
                          onChange={(e) => updateZone(zone.id, 'scope', e.target.value)}
                          className="w-full border-2 border-clay-ink bg-white px-2 py-1 text-sm text-clay-ink outline-none"
                        />
                      ) : (
                        zone.scope
                      )}
                    </td>
                    <td className="px-4 py-4 sm:px-5">
                      <FeeField
                        value={zone.fee}
                        currency={currency}
                        onChange={(fee) => updateZone(zone.id, 'fee', fee)}
                      />
                    </td>
                    <td className="px-4 py-4 text-end sm:px-5">
                      <button
                        type="button"
                        onClick={() => setEditingId(editing ? null : zone.id)}
                        className={cn(
                          'inline-flex h-9 w-9 items-center justify-center text-clay-ink hover:bg-clay-sunken',
                          focusRing,
                        )}
                        aria-label={t('common.edit')}
                        aria-pressed={editing}
                      >
                        <Pencil className="h-4 w-4" strokeWidth={2.25} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Free shipping */}
      <section className="flex flex-col gap-4 border-2 border-clay-ink bg-white p-4 shadow-clay-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-clay-ink bg-clay-accent text-white shadow-clay-icon"
            aria-hidden
          >
            <Truck className="h-5 w-5" strokeWidth={2.25} />
          </div>
          <div className="min-w-0 text-start">
            <p className="font-bold text-clay-ink sm:text-lg">
              {t('settings.delivery.freeShippingTitle')}
            </p>
            <p className="mt-1 text-sm text-clay-muted">
              {t('settings.delivery.freeShippingHint')}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3 sm:justify-end">
          <ClayToggle
            checked={Boolean(freeShipping.enabled)}
            onCheckedChange={(enabled) =>
              setForm((prev) => ({
                ...prev,
                freeShipping: { ...prev.freeShipping, enabled },
              }))
            }
            aria-label={t('settings.delivery.freeShippingTitle')}
            className={cn(
              'border-2 border-clay-ink shadow-none',
              'data-[state=checked]:!bg-[#00ff9d]',
              'data-[state=unchecked]:!bg-clay-sunken',
            )}
          />
          <FeeField
            value={freeShipping.threshold ?? 0}
            currency={currency}
            disabled={!freeShipping.enabled}
            onChange={(threshold) =>
              setForm((prev) => ({
                ...prev,
                freeShipping: { ...prev.freeShipping, threshold },
              }))
            }
          />
        </div>
      </section>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t-2 border-dashed border-clay-ink pt-6">
        <button
          type="button"
          onClick={handleCancel}
          disabled={saving}
          className={cn(
            'border-2 border-clay-ink bg-white px-8 py-3 text-base font-bold text-clay-ink shadow-clay-sm transition',
            'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-clay-icon',
            'active:translate-x-1 active:translate-y-1 active:shadow-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            focusRing,
          )}
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={cn(
            'border-2 border-clay-ink bg-clay-accent px-10 py-3 text-base font-bold text-white shadow-clay-sm transition',
            'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-clay-icon',
            'active:translate-x-1 active:translate-y-1 active:shadow-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            focusRing,
          )}
        >
          {saving ? t('common.loading') : t('settings.saveChanges')}
        </button>
      </div>
    </div>
  )
}
