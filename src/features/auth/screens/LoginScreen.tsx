import { createSignal, onCleanup } from 'solid-js'
import { createStore } from 'solid-js/store'
import { toast, useStack } from 'oniva-design'
import Button from '@/shared/ui/Button'
import ErrorAlert from '@/shared/ui/ErrorAlert'
import LinkButton from '@/shared/ui/LinkButton'
import PhoneField from '@/shared/ui/PhoneField'
import TextField from '@/shared/ui/TextField'
import { routes } from '@/app/routes'
import { saveSession } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { runAfterLogin, setAfterLogin } from '@/shared/auth/after-login'
import { DEFAULT_COUNTRY } from '@/shared/phone/countries'
import { loginErrorMessage, loginWithPassword } from '@/features/auth/api'
import AuthShell from '@/features/auth/components/AuthShell'
import type { LoginErrors, LoginForm } from '@/features/auth/types'
import { isValid, validateLogin } from '@/features/auth/validation'
import '@/features/auth/auth.css'

/**
 * Đăng nhập bằng số điện thoại + mật khẩu (tài khoản khách). Xong thì đóng màn, các tab tự đọc phiên mới.
 * "Đăng ký" mở màn Tạo tài khoản chồng lên, quay lại là về Đăng nhập. "Quên mật khẩu?" mở màn Đặt lại mật khẩu.
 */
export default function LoginScreen() {
  const stack = useStack()
  const [form, setForm] = createStore<LoginForm>({ phone: '', password: '' })
  const [country, setCountry] = createSignal(DEFAULT_COUNTRY.code)
  const [errors, setErrors] = createSignal<LoginErrors>({})
  const [submitting, setSubmitting] = createSignal(false)
  const [apiError, setApiError] = createSignal<string | null>(null)

  // rời màn mà chưa đăng nhập thì bỏ việc đang chờ
  onCleanup(() => setAfterLogin())

  const edit = (key: keyof LoginForm, value: string) => {
    setForm(key, value)
    setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const error = (key: keyof LoginForm) => {
    const k = errors()[key]
    return k ? t(k) : undefined
  }

  const submit = async () => {
    if (submitting()) return
    const next = validateLogin(form)
    // backend chỉ nhận số di động Việt Nam
    if (country() !== DEFAULT_COUNTRY.code) next.phone = 'AUTH_PHONE_INVALID_M'
    setErrors(next)
    if (!isValid(next)) return
    const { phone, password } = form
    setSubmitting(true)
    try {
      await withOverlayLoading(async () => saveSession(await loginWithPassword(phone, password), 'customer'), t('AUTH_LOGGING_IN_M'))
      toast('success', t('AUTH_LOGIN_SUCCESS_M'))
      runAfterLogin()
      stack.pop()
    } catch (e) {
      setApiError(loginErrorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title={t('AUTH_WELCOME_BACK_M')} subtitle={t('AUTH_ENTER_DETAILS_M')} back>
      <form
        class="auth-form"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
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
          label={t('AUTH_PASSWORD_M')}
          type="password"
          autocomplete="current-password"
          enterkeyhint="done"
          value={form.password}
          error={error('password')}
          onInput={(v) => edit('password', v)}
          onEnter={() => void submit()}
        />
        <LinkButton tone="primary" class="auth-forgot" to={() => routes.forgotPassword()}>
          {t('AUTH_FORGOT_M')}
        </LinkButton>
        <Button gradient size="large" block disabled={submitting()} onClick={() => void submit()}>
          {t('AUTH_SIGN_IN_M')}
        </Button>
      </form>

      <p class="auth-switch">
        {t('AUTH_NO_ACCOUNT_M')}{' '}
        <LinkButton tone="primary" to={() => routes.register()}>
          {t('AUTH_SIGN_UP_M')}
        </LinkButton>
      </p>

      <ErrorAlert title={t('AUTH_LOGIN_FAILED_TITLE_M')} message={apiError()} onClose={() => setApiError(null)} />
    </AuthShell>
  )
}
