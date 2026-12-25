import { img } from '@/core/assets/image-map'
import ShieldCheck from 'lucide-solid/icons/shield-check'
import { createSignal, onMount } from 'solid-js'
import { toast, useStack } from 'oniva-design'
import ErrorAlert from '@/shared/ui/ErrorAlert'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { createCountdown } from '@/shared/otp/otp-countdown'
import { authErrorMessage, sendResetOtp, verifyOtp } from '@/features/auth/api'
import OtpForm from '@/features/auth/components/OtpForm'
import { OTP_RESEND_SECONDS } from '@/features/auth/constants'
import { validateOtp } from '@/features/auth/validation'
import '@/shared/styles/screen.css'
import AuthShell from '@/features/auth/components/AuthShell'
import '@/features/auth/auth.css'

/**
 * Đặt lại mật khẩu, bước 2: nhập mã OTP 6 số đã gửi về email. Xác nhận xong backend gửi mật khẩu mới về email,
 * app quay về màn Đăng nhập. `tel`: số điện thoại ở bước 1 (nằm trên URL nên tải lại trang vẫn mở đúng màn).
 */
export default function ResetOtpScreen(p: { tel: string }) {
  const stack = useStack()
  const countdown = createCountdown()
  const [otp, setOtp] = createSignal('')
  const [error, setError] = createSignal<string>()
  const [busy, setBusy] = createSignal(false)
  const [apiError, setApiError] = createSignal<string | null>(null)

  // mã vừa được gửi ở bước 1: đếm ngược ngay từ lúc vào màn
  onMount(() => countdown.start(OTP_RESEND_SECONDS))

  const confirm = async () => {
    if (busy()) return
    const err = validateOtp(otp())
    setError(err)
    if (err) return
    const code = otp()
    setBusy(true)
    try {
      await withOverlayLoading(() => verifyOtp(p.tel, code))
      toast('success', t('AUTH_RESET_SUCCESS_M'))
      // về Đăng nhập đang mở bên dưới để dùng mật khẩu mới trong email
      if (stack.depth() > 1) stack.pop()
      else stack.replace(routes.login())
    } catch (e) {
      setOtp('')
      setApiError(authErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const resend = async () => {
    if (busy()) return
    setBusy(true)
    try {
      await withOverlayLoading(() => sendResetOtp(p.tel))
      setOtp('')
      setError(undefined)
      countdown.start(OTP_RESEND_SECONDS)
      toast('success', t('AUTH_OTP_RESENT_M'))
    } catch (e) {
      setApiError(authErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      art={img('AUTH_OTP_ICON_M')}
      icon={<ShieldCheck size={30} strokeWidth={1.75} />}
      title={t('AUTH_OTP_TITLE_M')}
      subtitle={t('AUTH_OTP_DESC_M')}
      back
    >
      <OtpForm
        value={otp()}
        error={error()}
        busy={busy()}
        confirmLabel={t('COMMON_CONFIRM_M')}
        seconds={countdown.seconds()}
        onInput={(v) => {
          setOtp(v)
          setError(undefined)
        }}
        onConfirm={() => void confirm()}
        onResend={() => void resend()}
      />
      <ErrorAlert title={t('AUTH_RESET_FAILED_TITLE_M')} message={apiError()} onClose={() => setApiError(null)} />
    </AuthShell>
  )
}
