import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AuthLayout from '../components/layout/AuthLayout'
import SignUpForm from '../features/auth/components/SignUpForm'

export default function SignUpPage() {
  const { t } = useTranslation()

  return (
    <AuthLayout
      title={t('auth.createTitle')}
      subtitle={t('auth.createSubtitle')}
      footer={
        <p className="text-sm text-clay-muted">
          {t('auth.haveAccount')}{' '}
          <Link
            to="/login"
            className="text-lg font-black text-clay-accent underline decoration-2 underline-offset-4"
          >
            {t('auth.signIn')}
          </Link>
        </p>
      }
    >
      <SignUpForm />
    </AuthLayout>
  )
}
