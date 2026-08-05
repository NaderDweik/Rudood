import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { useToast } from '../../../components/ui/toast-context'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { SettingsSection, SettingsBlock, SettingsSaveBar } from '../components'
import { SETTINGS_SECTIONS } from '../constants'

export default function QuickRepliesSettingsPanel() {
  const { t } = useTranslation()
  const { settings, saveSection, saving } = useOutletContext()
  const toast = useToast()
  const [replies, setReplies] = useState(settings?.quickReplies ?? [])

  useEffect(() => {
    if (settings?.quickReplies) setReplies(settings.quickReplies)
  }, [settings?.quickReplies])

  const updateReply = (id, text) => {
    setReplies((prev) => prev.map((r) => (r.id === id ? { ...r, text } : r)))
  }

  const addReply = () => {
    setReplies((prev) => [...prev, { id: `qr-${Date.now()}`, text: '' }])
  }

  const removeReply = (id) => {
    setReplies((prev) => prev.filter((r) => r.id !== id))
  }

  const handleSave = async () => {
    await saveSection(SETTINGS_SECTIONS.QUICK_REPLIES, replies)
    toast.success(t('settings.saved'))
  }

  return (
    <SettingsSection
      title={t('settings.nav.quickReplies')}
      description={t('settings.quickReplies.subtitle')}
    >
      <SettingsBlock title={t('settings.nav.quickReplies')} tone="yellow">
        <div className="mb-6 flex justify-end">
          <button
            type="button"
            onClick={addReply}
            className={cn(
              'inline-flex items-center gap-1.5 border-2 border-clay-ink bg-white px-3 py-1.5 text-xs font-bold text-clay-ink shadow-clay-icon',
              focusRing,
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            {t('settings.quickReplies.add')}
          </button>
        </div>
        <ul className="space-y-4">
          {replies.map((reply) => (
            <li key={reply.id} className="flex gap-2">
              <ClayTextarea
                brutal
                containerClassName="flex-1"
                rows={2}
                value={reply.text}
                onChange={(e) => updateReply(reply.id, e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeReply(reply.id)}
                className={cn('mt-2 shrink-0 text-clay-subtle hover:text-danger', focusRing)}
                aria-label={t('common.delete')}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </SettingsBlock>

      <SettingsSaveBar onSave={handleSave} saving={saving} />
    </SettingsSection>
  )
}
