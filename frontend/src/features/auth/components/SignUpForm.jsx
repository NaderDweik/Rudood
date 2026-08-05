import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Mail, Store } from 'lucide-react'
import { ClayInput } from '../../../components/ui/ClayInput'
import { cn } from '../../../lib/cn'
import { focusRing } from '../../../lib/styles'
import { toApiError } from '../../api'
import { makeSignUpSchema } from '../schemas'
import { useAuth } from '../authContext'
import { AuthPasswordInput } from './AuthPasswordInput'
import { AuthFormError } from './AuthFormError'

export default function SignUpForm() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { signup } = useAuth()
  const schema = useMemo(() => makeSignUpSchema(t), [t])
  const isRtl = i18n.dir() === 'rtl'
  const [formError, setFormError] = useState(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { shopName: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async (data) => {
    setFormError(null)
    try {
      await signup({ shopName: data.shopName, email: data.email, password: data.password })
      navigate('/', { replace: true })
    } catch (error) {
      const apiError = toApiError(error)
      if (apiError.details.length) {
        apiError.details.forEach(({ field, message }) => {
          setError(field === 'name' ? 'shopName' : field, { message })
        })
      } else if (apiError.code === 'EMAIL_TAKEN') {
        setError('email', { message: t('auth.errors.EMAIL_TAKEN') })
      } else {
        setFormError(
          t(`auth.errors.${apiError.code}`, {
            defaultValue: apiError.message || t('auth.errors.UNKNOWN_ERROR'),
          }),
        )
      }
    }
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthFormError message={formError} />

      <ClayInput
        brutal
        label={t('auth.shopName')}
        type="text"
        autoComplete="organization"
        placeholder={t('auth.shopNamePlaceholder')}
        error={errors.shopName?.message}
        endIcon={<Store className="h-5 w-5" strokeWidth={2.25} aria-hidden />}
        {...register('shopName')}
      />

      <ClayInput
        brutal
        label={t('auth.email')}
        type="email"
        autoComplete="email"
        placeholder={t('auth.emailPlaceholder')}
        error={errors.email?.message}
        endIcon={<Mail className="h-5 w-5" strokeWidth={2.25} aria-hidden />}
        {...register('email')}
      />

      <AuthPasswordInput
        label={t('auth.password')}
        autoComplete="new-password"
        error={errors.password?.message}
        registerProps={register('password')}
      />

      <AuthPasswordInput
        label={t('auth.confirmPassword')}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        registerProps={register('confirmPassword')}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          'mt-1 flex w-full items-center justify-center gap-2 border-[3px] border-clay-ink bg-clay-accent px-6 py-3.5 text-lg font-black text-clay-ink shadow-[4px_4px_0_0_var(--color-clay-ink)] transition',
          'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--color-clay-ink)]',
          'active:translate-x-1 active:translate-y-1 active:shadow-none',
          'disabled:cursor-not-allowed disabled:opacity-60',
          focusRing,
        )}
      >
        {isSubmitting ? t('auth.creatingAccount') : t('auth.createAccount')}
        {!isSubmitting ? (
          <ArrowLeft
            className={cn('h-5 w-5', !isRtl && 'rotate-180')}
            strokeWidth={2.75}
            aria-hidden
          />
        ) : null}
      </button>
    </form>
  )
}
