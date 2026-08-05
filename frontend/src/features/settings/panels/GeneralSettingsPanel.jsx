import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { useToast } from '../../../components/ui/toast-context'
import { useLanguage } from '../../../i18n/useLanguage'
import { SettingsSection, SettingsBlock, SettingsSaveBar } from '../components'
import { SETTINGS_SECTIONS, SHOP_NICHES } from '../constants'

const TIMEZONES = ['Asia/Amman', 'Asia/Dubai', 'Asia/Riyadh']

export default function GeneralSettingsPanel() {
  const { t } = useTranslation()
  const { settings, saveSection, saving } = useOutletContext()
  const { setLang } = useLanguage()
  const toast = useToast()
  const [form, setForm] = useState(settings?.general ?? {})

  useEffect(() => {
    if (settings?.general) setForm(settings.general)
  }, [settings?.general])

  const handleSave = async () => {
    await saveSection(SETTINGS_SECTIONS.GENERAL, form)
    setLang(form.defaultLanguage)
    toast.success(t('settings.saved'))
  }

  const nicheOptions = SHOP_NICHES.map((n) => ({
    value: n,
    label: t(`settings.niches.${n}`),
  }))

  const langOptions = [
    { value: 'ar', label: t('common.arabic') },
    { value: 'en', label: t('common.english') },
  ]

  const timezoneOptions = TIMEZONES.map((tz) => ({ value: tz, label: tz }))
  if (form.timezone && !TIMEZONES.includes(form.timezone)) {
    timezoneOptions.unshift({ value: form.timezone, label: form.timezone })
  }

  return (
    <SettingsSection
      title={t('settings.general.cardTitle')}
      description={t('settings.general.cardSubtitle')}
    >
      <SettingsBlock title={t('settings.general.shopProfile')} tone="yellow">
        <div className="grid gap-6 sm:grid-cols-2">
          <ClayInput
            brutal
            label={t('auth.shopName')}
            value={form.shopName ?? ''}
            onChange={(e) => setForm((p) => ({ ...p, shopName: e.target.value }))}
          />
          <ClaySelect
            brutal
            label={t('settings.general.niche')}
            value={form.niche ?? 'fashion'}
            onChange={(e) => setForm((p) => ({ ...p, niche: e.target.value }))}
            options={nicheOptions}
          />
        </div>
      </SettingsBlock>

      <SettingsBlock title={t('settings.general.regional')} tone="pink">
        <div className="grid gap-6 sm:grid-cols-2">
          <ClaySelect
            brutal
            label={t('settings.general.language')}
            value={form.defaultLanguage ?? 'ar'}
            onChange={(e) => setForm((p) => ({ ...p, defaultLanguage: e.target.value }))}
            options={langOptions}
          />
          <ClaySelect
            brutal
            label={t('settings.general.timezone')}
            value={form.timezone ?? 'Asia/Amman'}
            onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
            options={timezoneOptions}
            hint={t('settings.general.timezoneHint')}
            className="dir-ltr text-start"
            dir="ltr"
          />
        </div>
      </SettingsBlock>

      <SettingsSaveBar onSave={handleSave} saving={saving} />
    </SettingsSection>
  )
}
