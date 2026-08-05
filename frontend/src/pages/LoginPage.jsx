import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AuthLayout from '../components/layout/AuthLayout'
import LoginForm from '../features/auth/components/LoginForm'

export default function LoginPage() {
  const { t } = useTranslation()

  return (
    <AuthLayout
      title={t('auth.signIn')}
      subtitle={t('auth.signInSubtitle')}
      footer={
        <p className="text-sm text-clay-muted">
          {t('auth.newToRudood')}{' '}
          <Link
            to="/signup"
            className="text-lg font-black text-clay-accent underline decoration-2 underline-offset-4"
          >
            {t('auth.createOne')}
          </Link>
        </p>
      }
    >
      <LoginForm />
    </AuthLayout>
  )
}
