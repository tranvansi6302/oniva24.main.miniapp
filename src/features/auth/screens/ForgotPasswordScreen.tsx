import { img } from '@/core/assets/image-map'
import LockKeyhole from 'lucide-solid/icons/lock-keyhole'
import { createSignal } from 'solid-js'
import { toast, useStack } from 'oniva-design'
import Button from '@/shared/ui/Button'
import ErrorAlert from '@/shared/ui/ErrorAlert'
import LinkButton from '@/shared/ui/LinkButton'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { authErrorMessage, sendResetOtp } from '@/features/auth/api'
import PhoneField from '@/shared/ui/PhoneField'
import { DEFAULT_COUNTRY } from '@/shared/phone/countries'
import AuthShell from '@/features/auth/components/AuthShell'
import { toVnMobile } from '@/features/auth/phone'
import { validateForgotPhone } from '@/features/auth/validation'
import '@/features/auth/auth.css'

/**
 * Đặt lại mật khẩu, bước 1: nhập số điện thoại → gửi mã OTP về email của tài khoản → sang màn nhập mã (`routes.resetOtp`).
 * Mở từ "Quên mật khẩu?" ở màn Đăng nhập nên "Đăng nhập ngay" chỉ cần quay lại.
 */
export default function ForgotPasswordScreen() {
  const stack = useStack()
  const [phone, setPhone] = createSignal('')
  const [country, setCountry] = createSignal(DEFAULT_COUNTRY.code)
  const [error, setError] = createSignal<string>()
  const [submitting, setSubmitting] = createSignal(false)
  const [apiError, setApiError] = createSignal<string | null>(null)

  // mở thẳng từ URL (không có màn Đăng nhập phía sau) thì "Đăng nhập ngay" thay màn bằng Đăng nhập
  const goLogin = () => (stack.depth() > 1 ? stack.pop() : stack.replace(routes.login()))

  const submit = async () => {
    if (submitting()) return
    const err = country() !== DEFAULT_COUNTRY.code ? 'AUTH_PHONE_INVALID_M' : validateForgotPhone(phone())
    setError(err)
    if (err) return
    const tel = toVnMobile(phone())
    setSubmitting(true)
    try {
      await withOverlayLoading(() => sendResetOtp(tel))
      toast('success', t('AUTH_OTP_SENT_M'))
      stack.replace(routes.resetOtp(tel))
    } catch (e) {
      setApiError(authErrorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      art={img('ACCOUNT_CHANGE_PASSWORD_ICON_M')}
      icon={<LockKeyhole size={30} strokeWidth={1.75} />}
      title={t('AUTH_FORGOT_TITLE_M')}
      subtitle={t('AUTH_FORGOT_DESC_M')}
      back
    >
      <div class="auth-form">
        <PhoneField
          label={t('AUTH_PHONE_M')}
          value={phone()}
          country={country()}
          error={error() && t(error()!)}
          onCountryChange={(code) => {
            setCountry(code)
            setError(undefined)
          }}
          onInput={(v) => {
            setPhone(v)
            setError(undefined)
          }}
          onEnter={() => void submit()}
        />
        <Button gradient size="large" block disabled={submitting()} onClick={() => void submit()}>
          {t('AUTH_SEND_CODE_M')}
        </Button>
      </div>

      <p class="auth-switch">
        <LinkButton tone="primary" onClick={goLogin}>
          {t('AUTH_LOGIN_NOW_M')}
        </LinkButton>
      </p>

      <ErrorAlert title={t('AUTH_SEND_CODE_FAILED_TITLE_M')} message={apiError()} onClose={() => setApiError(null)} />
    </AuthShell>
  )
}
