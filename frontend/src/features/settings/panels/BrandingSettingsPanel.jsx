import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, RotateCcw } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { ClayButton } from '../../../components/ui/ClayButton'
import { useToast } from '../../../components/ui/toast-context'
import { SettingsSection, SettingsBlock, SettingsSaveBar } from '../components'
import {
  BRAND_PRESETS,
  DEFAULT_BRAND,
  applyBrand,
  getBrand,
  saveBrand,
} from '../../branding/brandingStorage'

function ColorField({ label, hint, value, onChange }) {
  return (
    <div className="flex flex-col gap-2 text-start">
      <span className="text-sm font-bold text-clay-ink">{label}</span>
      <div className="flex items-center gap-3 border-2 border-clay-ink bg-white p-2.5 focus-within:shadow-[_-4px_4px_0_0_var(--color-clay-secondary)]">
        <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden border-2 border-clay-ink">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] cursor-pointer border-0 p-0"
            aria-label={label}
          />
        </label>
        <span className="font-mono text-sm uppercase text-clay-muted">{value}</span>
      </div>
      {hint && <p className="text-xs text-clay-muted">{hint}</p>}
    </div>
  )
}

export default function BrandingSettingsPanel() {
  const { t } = useTranslation()
  const toast = useToast()
  const [brand, setBrand] = useState(() => getBrand())

  const commit = (next) => {
    setBrand(next)
    applyBrand(next)
  }

  const handleSave = () => {
    saveBrand(brand)
    toast.success(t('settings.saved'))
  }

  const handleReset = () => {
    commit(DEFAULT_BRAND)
    saveBrand(DEFAULT_BRAND)
    toast.success(t('settings.branding.resetDone'))
  }

  return (
    <SettingsSection
      title={t('settings.nav.branding')}
      description={t('settings.branding.colorsHint')}
    >
      <SettingsBlock title={t('settings.branding.colors')} tone="yellow">
        <div className="grid gap-6 sm:grid-cols-2">
          <ColorField
            label={t('settings.branding.primary')}
            hint={t('settings.branding.primaryHint')}
            value={brand.primary}
            onChange={(primary) => commit({ ...brand, primary })}
          />
          <ColorField
            label={t('settings.branding.secondary')}
            hint={t('settings.branding.secondaryHint')}
            value={brand.secondary}
            onChange={(secondary) => commit({ ...brand, secondary })}
          />
        </div>
        <div className="mt-4">
          <ClayButton
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={handleReset}
            type="button"
          >
            {t('settings.branding.reset')}
          </ClayButton>
        </div>
      </SettingsBlock>

      <SettingsBlock title={t('settings.branding.presets')} tone="pink">
        <p className="mb-4 text-sm text-clay-muted">{t('settings.branding.presetsHint')}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_PRESETS.map((preset) => {
            const active =
              brand.primary.toLowerCase() === preset.primary.toLowerCase() &&
              brand.secondary.toLowerCase() === preset.secondary.toLowerCase()
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => commit({ primary: preset.primary, secondary: preset.secondary })}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-start gap-2 border-2 border-clay-ink bg-white p-3 text-start shadow-clay-icon transition',
                  active && 'bg-clay-bg outline outline-2 outline-offset-2 outline-clay-accent',
                )}
              >
                <span className="flex w-full items-center justify-between">
                  <span className="flex gap-1.5">
                    <span
                      className="h-6 w-6 border-2 border-clay-ink"
                      style={{ background: preset.primary }}
                      aria-hidden
                    />
                    <span
                      className="h-6 w-6 border-2 border-clay-ink"
                      style={{ background: preset.secondary }}
                      aria-hidden
                    />
                  </span>
                  {active && <Check className="h-4 w-4 text-clay-accent-strong" strokeWidth={2} />}
                </span>
                <span className="text-sm font-bold text-clay-ink">
                  {t(`settings.branding.presetNames.${preset.labelKey}`)}
                </span>
              </button>
            )
          })}
        </div>
      </SettingsBlock>

      <SettingsBlock title={t('settings.branding.preview')} tone="ink">
        <div className="flex flex-wrap items-center gap-3">
          <ClayButton variant="primary">{t('settings.branding.previewCta')}</ClayButton>
          <span className="border-2 border-clay-ink bg-clay-secondary px-3 py-1.5 text-sm font-bold text-clay-ink">
            {t('settings.branding.previewChip')}
          </span>
        </div>
      </SettingsBlock>

      <SettingsSaveBar onSave={handleSave} />
    </SettingsSection>
  )
}
