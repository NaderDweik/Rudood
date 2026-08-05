import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Compass } from 'lucide-react'
import { ClayButton } from '../components/ui/ClayButton'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center sm:min-h-screen">
      <div className="surface-icon mb-5 flex h-16 w-16 items-center justify-center rounded-clay-lg text-clay-accent">
        <Compass className="h-8 w-8" strokeWidth={1.5} />
      </div>
      <p className="text-4xl font-bold text-clay-ink">404</p>
      <p className="mt-2 text-lg font-medium text-clay-ink">{t('states.notFoundTitle')}</p>
      <p className="mt-1 max-w-xs text-sm text-clay-muted">{t('states.notFoundBody')}</p>
      <Link to="/inbox" className="mt-6">
        <ClayButton variant="primary">{t('states.goInbox')}</ClayButton>
      </Link>
    </div>
  )
}
