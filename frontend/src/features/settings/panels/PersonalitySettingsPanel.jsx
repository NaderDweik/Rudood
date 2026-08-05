import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { useToast } from '../../../components/ui/toast-context'
import { SettingsSection, SettingsBlock, SettingsSaveBar } from '../components'
import {
  SETTINGS_SECTIONS,
  TONE_PRESETS,
  DIALECTS,
  EMOJI_LEVELS,
  GREETING_STYLES,
} from '../constants'

export default function PersonalitySettingsPanel() {
  const { t } = useTranslation()
  const { settings, saveSection, saving } = useOutletContext()
  const toast = useToast()
  const [form, setForm] = useState(settings?.personality ?? {})

  useEffect(() => {
    if (settings?.personality) setForm(settings.personality)
  }, [settings?.personality])

  const handleSave = async () => {
    await saveSection(SETTINGS_SECTIONS.PERSONALITY, form)
    toast.success(t('settings.saved'))
  }

  const selectOptions = (keys, prefix) =>
    keys.map((k) => ({ value: k, label: t(`${prefix}.${k}`) }))

  return (
    <SettingsSection
      title={t('settings.ai.personalityTitle')}
      description={t('settings.ai.subtitle')}
    >
      <SettingsBlock title={t('settings.ai.personalityTitle')} tone="yellow">
        <div className="grid gap-6 sm:grid-cols-2">
          <ClaySelect
            brutal
            label={t('settings.ai.tone')}
            value={form.tone ?? 'friendly'}
            onChange={(e) => setForm((p) => ({ ...p, tone: e.target.value }))}
            options={selectOptions(TONE_PRESETS, 'settings.ai.tones')}
          />
          <ClaySelect
            brutal
            label={t('settings.ai.dialect')}
            value={form.dialect ?? 'jordanian'}
            onChange={(e) => setForm((p) => ({ ...p, dialect: e.target.value }))}
            options={selectOptions(DIALECTS, 'settings.ai.dialects')}
          />
          <ClaySelect
            brutal
            label={t('settings.ai.emojiLevel')}
            value={form.emojiLevel ?? 'medium'}
            onChange={(e) => setForm((p) => ({ ...p, emojiLevel: e.target.value }))}
            options={selectOptions(EMOJI_LEVELS, 'settings.ai.emojiLevels')}
          />
          <ClaySelect
            brutal
            label={t('settings.ai.greetingStyle')}
            value={form.greetingStyle ?? 'warm'}
            onChange={(e) => setForm((p) => ({ ...p, greetingStyle: e.target.value }))}
            options={selectOptions(GREETING_STYLES, 'settings.ai.greetingStyles')}
          />
        </div>
        <div className="mt-6 space-y-2">
          <ClayToggle
            checked={form.trainingModeDefault ?? false}
            onCheckedChange={(v) => setForm((p) => ({ ...p, trainingModeDefault: v }))}
            label={t('settings.ai.trainingDefault')}
          />
          <p className="text-xs text-clay-muted">{t('settings.ai.trainingDefaultHint')}</p>
        </div>
      </SettingsBlock>

      <SettingsBlock title={t('settings.ai.catalogVoiceTitle')} tone="pink">
        <p className="mb-4 text-sm text-clay-muted">{t('settings.ai.catalogVoiceHint')}</p>
        <div className="space-y-4">
          <div>
            <ClayToggle
              checked={form.mentionLowStock !== false}
              onCheckedChange={(v) => setForm((p) => ({ ...p, mentionLowStock: v }))}
              label={t('settings.ai.mentionLowStock')}
            />
            <p className="mt-1 text-xs text-clay-muted">{t('settings.ai.mentionLowStockHint')}</p>
          </div>
          <div>
            <ClayToggle
              checked={form.mentionDiscounts !== false}
              onCheckedChange={(v) => setForm((p) => ({ ...p, mentionDiscounts: v }))}
              label={t('settings.ai.mentionDiscounts')}
            />
            <p className="mt-1 text-xs text-clay-muted">{t('settings.ai.mentionDiscountsHint')}</p>
          </div>
        </div>
      </SettingsBlock>

      <SettingsBlock title={t('settings.ai.neverSayTitle')} tone="ink">
        <p className="mb-4 text-sm text-clay-muted">{t('settings.ai.neverSayHint')}</p>
        <ClayTextarea
          brutal
          rows={3}
          value={form.neverSay ?? ''}
          onChange={(e) => setForm((p) => ({ ...p, neverSay: e.target.value }))}
          placeholder={t('settings.ai.neverSayPlaceholder')}
        />
      </SettingsBlock>

      <SettingsSaveBar onSave={handleSave} saving={saving} />
    </SettingsSection>
  )
}
