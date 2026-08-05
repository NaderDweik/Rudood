import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { useToast } from '../../../components/ui/toast-context'
import { SettingsSection, SettingsBlock, SettingsSaveBar } from '../components'
import { SETTINGS_SECTIONS } from '../constants'

export default function AutomationSettingsPanel() {
  const { t } = useTranslation()
  const { settings, saveSection, saving } = useOutletContext()
  const toast = useToast()
  const [form, setForm] = useState(settings?.automation ?? {})

  useEffect(() => {
    if (settings?.automation) setForm(settings.automation)
  }, [settings?.automation])

  const handleSave = async () => {
    await saveSection(SETTINGS_SECTIONS.AUTOMATION, form)
    toast.success(t('settings.saved'))
  }

  return (
    <SettingsSection
      title={t('settings.nav.automation')}
      description={t('settings.automation.subtitle')}
    >
      <SettingsBlock title={t('settings.automation.aiTitle')} tone="yellow">
        <ClayToggle
          checked={form.aiEnabled ?? true}
          onCheckedChange={(v) => setForm((p) => ({ ...p, aiEnabled: v }))}
          label={t('settings.automation.aiEnabled')}
        />
        <p className="mt-1 text-xs text-clay-muted">{t('settings.automation.aiEnabledHint')}</p>
      </SettingsBlock>

      <SettingsBlock title={t('settings.automation.followUpTitle')} tone="pink">
        <ClayToggle
          checked={form.followUpEnabled ?? false}
          onCheckedChange={(v) => setForm((p) => ({ ...p, followUpEnabled: v }))}
          label={t('settings.automation.followUpEnabled')}
        />
        <ClayInput
          brutal
          containerClassName="mt-4 max-w-xs"
          type="number"
          min="1"
          label={t('settings.automation.followUpDelay')}
          value={form.followUpDelayHours ?? 24}
          onChange={(e) => setForm((p) => ({ ...p, followUpDelayHours: Number(e.target.value) }))}
          disabled={!form.followUpEnabled}
        />
      </SettingsBlock>

      <SettingsBlock title={t('settings.automation.stockTitle')} tone="ink">
        <p className="mb-4 text-sm text-clay-muted">{t('settings.automation.stockHint')}</p>
        <ClayToggle
          checked={form.autoDecrementOnShip ?? false}
          onCheckedChange={(v) => setForm((p) => ({ ...p, autoDecrementOnShip: v }))}
          label={t('settings.automation.autoDecrementOnShip')}
        />
      </SettingsBlock>

      <SettingsBlock title={t('settings.automation.dndTitle')} tone="yellow">
        <p className="mb-4 text-sm text-clay-muted">{t('settings.automation.dndHint')}</p>
        <ClayToggle
          checked={form.dndEnabled ?? false}
          onCheckedChange={(v) => setForm((p) => ({ ...p, dndEnabled: v }))}
          label={t('settings.automation.dndEnabled')}
        />
        <div className="mt-4 grid max-w-md grid-cols-1 gap-4 sm:grid-cols-2">
          <ClayInput
            brutal
            type="time"
            label={t('settings.automation.dndStart')}
            value={form.dndStart ?? '23:00'}
            onChange={(e) => setForm((p) => ({ ...p, dndStart: e.target.value }))}
            disabled={!form.dndEnabled}
          />
          <ClayInput
            brutal
            type="time"
            label={t('settings.automation.dndEnd')}
            value={form.dndEnd ?? '08:00'}
            onChange={(e) => setForm((p) => ({ ...p, dndEnd: e.target.value }))}
            disabled={!form.dndEnabled}
          />
        </div>
      </SettingsBlock>

      <SettingsSaveBar onSave={handleSave} saving={saving} />
    </SettingsSection>
  )
}
