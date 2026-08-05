import { Navigate, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SettingsLayout } from '../components/layout/SettingsLayout'
import { ErrorState } from '../components/patterns/ErrorState'
import { LoadingState } from '../components/patterns/LoadingState'
import { useSettings } from '../features/settings/hooks/useSettings'
import { settingsNavItems } from '../features/settings/settingsNav'

export default function SettingsPage() {
  const { t } = useTranslation()
  const settingsState = useSettings()

  const navItems = settingsNavItems.map((item) => ({
    ...item,
    label: t(`settings.nav.${item.key}`),
  }))

  if (settingsState.error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <ErrorState onRetry={settingsState.reload} />
      </div>
    )
  }

  if (settingsState.loading || !settingsState.settings) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <LoadingState />
      </div>
    )
  }

  return (
    <SettingsLayout
      title={t('settings.title')}
      subtitle={t('settings.subtitle')}
      items={navItems}
    >
      <Outlet context={settingsState} />
    </SettingsLayout>
  )
}

export function SettingsIndexRedirect() {
  return <Navigate to="general" replace />
}
