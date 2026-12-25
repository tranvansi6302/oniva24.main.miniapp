import { createSignal, Show } from 'solid-js'
import { createStore } from 'solid-js/store'
import { toast, useStack } from 'oniva-design'
import Button from '@/shared/ui/Button'
import Checkbox from '@/shared/ui/Checkbox'
import ErrorAlert from '@/shared/ui/ErrorAlert'
import LinkButton from '@/shared/ui/LinkButton'
import TextField from '@/shared/ui/TextField'
import { routes } from '@/app/routes'
import { locale, t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { authErrorMessage, registerAccount } from '@/features/auth/api'
import PhoneField from '@/shared/ui/PhoneField'
import { DEFAULT_COUNTRY } from '@/shared/phone/countries'
import AuthShell from '@/features/auth/components/AuthShell'
import type { RegisterErrors, RegisterForm } from '@/features/auth/types'
import { isValid, validateRegister } from '@/features/auth/validation'
import '@/features/auth/auth.css'

/**
 * Tạo tài khoản khách: họ, tên, email, số điện thoại, mật khẩu + nhập lại, đồng ý điều khoản. Mã OTP luôn gửi qua email.
 * Gửi xong sang màn nhập OTP kích hoạt.
 * "Đăng nhập" quay lại màn Đăng nhập (mở từ tab Tài khoản thì thay màn này bằng Đăng nhập).
 */
export default function RegisterScreen() {
  const stack = useStack()
  const [form, setForm] = createStore<RegisterForm>({
    lastName: '',
    firstName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    otpMethod: 'email',
    agree: false,
  })
  const [country, setCountry] = createSignal(DEFAULT_COUNTRY.code)
  const [errors, setErrors] = createSignal<RegisterErrors>({})
  const [submitting, setSubmitting] = createSignal(false)
  const [apiError, setApiError] = createSignal<string | null>(null)

  // dưới màn này chỉ có thể là Đăng nhập (hoặc không có gì, khi mở từ tab Tài khoản)
  const goLogin = () => (stack.depth() > 1 ? stack.pop() : stack.replace(routes.login()))
  let formEl!: HTMLFormElement

  const edit = <K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) => {
    setForm(key, value)
    setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const error = (key: keyof RegisterErrors) => {
    const k = errors()[key]
    return k ? t(k) : undefined
  }

  /** Form dài: đưa ô lỗi đầu tiên vào giữa màn để người dùng thấy ngay chỗ cần sửa. */
  const showFirstError = () =>
    requestAnimationFrame(() => formEl.querySelector('.oniva-field-invalid, .auth-agree-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))

  const submit = async () => {
    if (submitting()) return
    const next = validateRegister(form)
    // backend chỉ nhận số di động Việt Nam
    if (country() !== DEFAULT_COUNTRY.code) next.phone = 'AUTH_PHONE_INVALID_M'
    setErrors(next)
    if (!isValid(next)) return showFirstError()
    const snapshot = { ...form }
    setSubmitting(true)
    try {
      await withOverlayLoading(() => registerAccount(snapshot, locale()))
      toast('success', t('AUTH_REGISTER_SUCCESS_M'))
      stack.replace(routes.activateOtp(snapshot.phone, snapshot.email.trim()))
    } catch (e) {
      setApiError(authErrorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title={t('AUTH_CREATE_ACCOUNT_M')} subtitle={t('AUTH_REGISTER_DETAILS_M')} back compact>
      <form
        ref={formEl}
        class="auth-form"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <div class="auth-row">
          <TextField
            floating
            autocomplete="family-name"
            enterkeyhint="next"
            label={t('AUTH_LAST_NAME_M')}
            value={form.lastName}
            error={error('lastName')}
            onInput={(v) => edit('lastName', v)}
          />
          <TextField
            floating
            autocomplete="given-name"
            enterkeyhint="next"
            label={t('AUTH_FIRST_NAME_M')}
            value={form.firstName}
            error={error('firstName')}
            onInput={(v) => edit('firstName', v)}
          />
        </div>
        <TextField
          floating
          type="email"
          inputmode="email"
          autocomplete="email"
          enterkeyhint="next"
          label={t('AUTH_EMAIL_M')}
          value={form.email}
          error={error('email')}
          onInput={(v) => edit('email', v)}
        />
        <PhoneField
          label={t('AUTH_PHONE_M')}
          value={form.phone}
          country={country()}
          error={error('phone')}
          onInput={(v) => edit('phone', v)}
          onCountryChange={(code) => {
            setCountry(code)
            setErrors((e) => ({ ...e, phone: undefined }))
          }}
        />
        <TextField
          floating
          type="password"
          autocomplete="new-password"
          enterkeyhint="next"
          label={t('AUTH_PASSWORD_M')}
          value={form.password}
          error={error('password')}
          onInput={(v) => edit('password', v)}
        />
        <TextField
          floating
          type="password"
          autocomplete="new-password"
          enterkeyhint="go"
          label={t('AUTH_CONFIRM_PASSWORD_M')}
          value={form.confirmPassword}
          error={error('confirmPassword')}
          onInput={(v) => edit('confirmPassword', v)}
          onEnter={() => void submit()}
        />

        <div class="auth-agree">
          <div class="auth-agree-row">
            <Checkbox checked={form.agree} onChange={(v) => edit('agree', v)} />
            <span class="auth-agree-text">
              {t('AUTH_AGREE_PREFIX_M')} <LinkButton to={() => routes.termsOfUse()}>{t('AUTH_TERMS_M')}</LinkButton> {t('AUTH_AGREE_AND_M')}{' '}
              <LinkButton to={() => routes.terms()}>{t('AUTH_PRIVACY_M')}</LinkButton>
            </span>
          </div>
          <Show when={error('agree')}>{(msg) => <p class="auth-agree-error">{msg()}</p>}</Show>
        </div>
        <Button gradient size="large" block disabled={submitting()} onClick={() => void submit()}>
          {t('AUTH_REGISTER_BUTTON_M')}
        </Button>
      </form>

      <p class="auth-switch">
        {t('AUTH_HAVE_ACCOUNT_M')}{' '}
        <LinkButton tone="primary" onClick={goLogin}>
          {t('AUTH_SIGN_IN_M')}
        </LinkButton>
      </p>

      <ErrorAlert title={t('AUTH_REGISTER_FAILED_TITLE_M')} message={apiError()} onClose={() => setApiError(null)} />
    </AuthShell>
  )
}
