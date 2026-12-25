import { Show } from 'solid-js'
import Button from '@/shared/ui/Button'
import OtpInput from '@/shared/ui/OtpInput'
import { t } from '@/core/i18n/i18n'
import ResendTimer from '@/features/auth/components/ResendTimer'
import { OTP_LENGTH } from '@/features/auth/constants'
import '@/features/auth/auth.css'

/**
 * Phần thân chung của màn nhập OTP (kích hoạt tài khoản, đặt lại mật khẩu): ô nhập 6 số,
 * nút xác nhận, đếm ngược gửi lại. Nằm trong `AuthShell`.
 */
export default function OtpForm(p: {
  value: string
  error?: string
  busy: boolean
  confirmLabel: string
  seconds: number
  onInput: (value: string) => void
  onConfirm: () => void
  onResend: () => void
}) {
  return (
    <div class="auth-otp-panel">
      <div class="auth-otp-field">
        <OtpInput aria-label={t('AUTH_OTP_LABEL_M')} value={p.value} length={OTP_LENGTH} error={!!p.error} disabled={p.busy} onInput={p.onInput} />
        <Show when={p.error}>{(key) => <span class="auth-otp-error">{t(key())}</span>}</Show>
      </div>

      <Button size="large" block gradient disabled={p.busy} onClick={() => p.onConfirm()}>
        {p.confirmLabel}
      </Button>

      <div class="auth-otp-resend">
        <span class="auth-otp-resend-text">{t('AUTH_OTP_NOT_RECEIVED_M')}</span>
        <ResendTimer seconds={p.seconds} disabled={p.busy} onResend={p.onResend} />
      </div>
    </div>
  )
}
