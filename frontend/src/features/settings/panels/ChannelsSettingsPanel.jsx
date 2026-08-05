import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Camera, CheckCircle2, Globe, MessageCircle } from 'lucide-react'
import { ClayToggle } from '../../../components/ui/ClayToggle'
import { useToast } from '../../../components/ui/toast-context'
import { cn } from '../../../lib/cn'
import { SettingsSaveBar } from '../components'
import { SETTINGS_SECTIONS } from '../constants'

const CHANNEL_META = {
  whatsapp: {
    Icon: MessageCircle,
    iconClass: 'bg-[#4ade80] text-clay-ink',
    detailKey: 'phone',
  },
  instagram: {
    Icon: Camera,
    iconClass: 'bg-[#fb7185] text-clay-ink',
    detailKey: 'username',
  },
  website: {
    Icon: Globe,
    iconClass: 'bg-clay-accent-strong text-white',
    detailKey: null,
  },
}

const CHANNEL_ORDER = ['whatsapp', 'instagram', 'website']

function ChannelCard({ channel, data, onCheckedChange, t }) {
  const meta = CHANNEL_META[channel]
  const { Icon, iconClass, detailKey } = meta
  const connected = Boolean(data?.connected)
  const detail =
    connected && detailKey && data?.[detailKey]
      ? data[detailKey]
      : t('settings.channels.notLinked')

  return (
    <div className="flex flex-wrap items-center gap-4 border-2 border-clay-ink bg-white p-4 shadow-clay-sm sm:flex-nowrap sm:gap-5 sm:p-5">
      <div
        className={cn(
          'flex h-14 w-14 shrink-0 items-center justify-center border-2 border-clay-ink shadow-clay-icon',
          iconClass,
        )}
        aria-hidden
      >
        <Icon className="h-7 w-7" strokeWidth={2.25} />
      </div>

      <div className="min-w-0 flex-1 text-start">
        <p className="font-bold text-clay-ink sm:text-lg">
          {t(`settings.channels.names.${channel}`)}
        </p>
        <p className="mt-0.5 truncate text-sm text-clay-muted" dir={channel === 'whatsapp' ? 'ltr' : undefined}>
          {detail}
        </p>
      </div>

      <div className="flex w-full shrink-0 items-center justify-between gap-3 sm:w-auto sm:justify-start">
        {connected ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-600">
            <CheckCircle2 className="h-4 w-4 text-sky-500" strokeWidth={2.5} aria-hidden />
            {t('settings.channels.connected')}
          </span>
        ) : (
          <span className="text-sm font-medium text-clay-muted">
            {t('settings.channels.disconnected')}
          </span>
        )}
        <ClayToggle
          checked={connected}
          onCheckedChange={onCheckedChange}
          aria-label={t(`settings.channels.names.${channel}`)}
          className={cn(
            'border-2 border-clay-ink shadow-none',
            'data-[state=checked]:!bg-[#00ff9d]',
            'data-[state=unchecked]:!bg-clay-sunken',
          )}
        />
      </div>
    </div>
  )
}

export default function ChannelsSettingsPanel() {
  const { t } = useTranslation()
  const { settings, saveSection, saving } = useOutletContext()
  const toast = useToast()
  const [form, setForm] = useState(settings?.channels ?? {})

  useEffect(() => {
    if (settings?.channels) setForm(settings.channels)
  }, [settings?.channels])

  const setConnected = (channel, connected) => {
    setForm((prev) => ({
      ...prev,
      [channel]: { ...prev[channel], connected },
    }))
  }

  const handleSave = async () => {
    await saveSection(SETTINGS_SECTIONS.CHANNELS, form)
    toast.success(t('settings.saved'))
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h3 className="font-display text-xl font-bold text-clay-ink sm:text-2xl">
          {t('settings.channels.cardTitle')}
        </h3>
        <p className="mt-1 text-sm text-clay-muted sm:text-base">
          {t('settings.channels.cardSubtitle')}
        </p>
      </header>

      <ul className="flex flex-col gap-4">
        {CHANNEL_ORDER.map((channel) => (
          <li key={channel}>
            <ChannelCard
              channel={channel}
              data={form[channel] ?? {}}
              onCheckedChange={(v) => setConnected(channel, v)}
              t={t}
            />
          </li>
        ))}
      </ul>

      <SettingsSaveBar onSave={handleSave} saving={saving} className="border-0 pt-0" />
    </div>
  )
}
