import * as yup from 'yup'

// Schemas are factories so validation messages follow the active language.
export function makeLoginSchema(t) {
  return yup.object({
    email: yup
      .string()
      .email(t('validation.emailInvalid'))
      .required(t('validation.emailRequired')),
    password: yup
      .string()
      .min(8, t('validation.passwordMin'))
      .required(t('validation.passwordRequired')),
  })
}

export function makeSignUpSchema(t) {
  return yup.object({
    shopName: yup
      .string()
      .trim()
      .min(2, t('validation.shopNameShort'))
      .required(t('validation.shopNameRequired')),
    email: yup
      .string()
      .email(t('validation.emailInvalid'))
      .required(t('validation.emailRequired')),
    password: yup
      .string()
      .min(8, t('validation.passwordMin'))
      .required(t('validation.passwordRequired')),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], t('validation.passwordsMatch'))
      .required(t('validation.confirmPasswordRequired')),
  })
}
