import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { useToast } from '../../../components/ui/toast-context'
import { SettingsSection, SettingsBlock, SettingsSaveBar } from '../components'
import { SETTINGS_SECTIONS } from '../constants'

export default function PaymentsSettingsPanel() {
  const { t } = useTranslation()
  const { settings, saveSection, saving } = useOutletContext()
  const toast = useToast()
  const [form, setForm] = useState(settings?.payments ?? {})

  useEffect(() => {
    if (settings?.payments) setForm(settings.payments)
  }, [settings?.payments])

  const handleSave = async () => {
    await saveSection(SETTINGS_SECTIONS.PAYMENTS, form)
    toast.success(t('settings.saved'))
  }

  const updateMethod = (method, field, value) => {
    setForm((prev) => ({
      ...prev,
      [method]: { ...prev[method], [field]: value },
    }))
  }

  return (
    <SettingsSection
      title={t('settings.nav.payments')}
      description={t('settings.payments.subtitle')}
    >
      <SettingsBlock title={t('orders.payment.cod')} tone="yellow">
        <ClayToggle
          checked={form.cod?.enabled ?? false}
          onCheckedChange={(v) => updateMethod('cod', 'enabled', v)}
          label={t('settings.payments.enabled')}
        />
        <ClayTextarea
          brutal
          containerClassName="mt-4"
          rows={2}
          label={t('settings.payments.instructions')}
          value={form.cod?.instructions ?? ''}
          onChange={(e) => updateMethod('cod', 'instructions', e.target.value)}
        />
      </SettingsBlock>

      <SettingsBlock title={t('orders.payment.cliq')} tone="pink">
        <ClayToggle
          checked={form.cliq?.enabled ?? false}
          onCheckedChange={(v) => updateMethod('cliq', 'enabled', v)}
          label={t('settings.payments.enabled')}
        />
        <ClayInput
          brutal
          containerClassName="mt-4"
          label={t('settings.payments.cliqAlias')}
          value={form.cliq?.alias ?? ''}
          onChange={(e) => updateMethod('cliq', 'alias', e.target.value)}
        />
      </SettingsBlock>

      <SettingsBlock title={t('orders.payment.transfer')} tone="ink">
        <ClayToggle
          checked={form.transfer?.enabled ?? false}
          onCheckedChange={(v) => updateMethod('transfer', 'enabled', v)}
          label={t('settings.payments.enabled')}
        />
        <ClayTextarea
          brutal
          containerClassName="mt-4"
          rows={2}
          label={t('settings.payments.bankDetails')}
          value={form.transfer?.bankDetails ?? ''}
          onChange={(e) => updateMethod('transfer', 'bankDetails', e.target.value)}
        />
      </SettingsBlock>

      <SettingsSaveBar onSave={handleSave} saving={saving} />
    </SettingsSection>
  )
}
