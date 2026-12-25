import Img from '@/shared/ui/Img'
import { img } from '@/core/assets/image-map'
import { createSignal, Show } from 'solid-js'
import { toast, useStack } from 'oniva-design'
import Smartphone from 'lucide-solid/icons/smartphone'
import { createQuery } from 'oniva-kit/cache/query'
import { authErrorMessage } from '@/shared/api-error'
import Button from '@/shared/ui/Button'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import TextField from '@/shared/ui/TextField'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { getMyProfile, myProfileKey } from '@/shared/user/api'
import { confirmPhoneChange, requestPhoneChange } from '@/features/account/api'
import OtpField from '@/features/account/components/OtpField'
import OtpHelp from '@/features/account/components/OtpHelp'
import { OTP_RESEND_SECONDS } from '@/features/account/constants'
import { normalizeVnPhone } from '@/features/account/contact'
import { createCountdown } from '@/shared/otp/otp-countdown'
import { markProfileChanged } from '@/features/account/state'
import { validateNewPhone, validateOtp } from '@/features/account/validation'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

/**
 * Đổi số điện thoại: nhập số mới → gửi mã (mã gửi về email hiện tại) → nhập mã. Sửa số sau khi đã gửi mã thì quay về
 * bước gửi mã. Xong: làm mới hồ sơ và quay lại.
 */
export default function ChangePhoneScreen() {
  const stack = useStack()
  const profile = createQuery(myProfileKey, () => getMyProfile())
  const countdown = createCountdown()
  const [tel, setTel] = createSignal('')
  const [sentTo, setSentTo] = createSignal('')
  const [otp, setOtp] = createSignal('')
  const [telError, setTelError] = createSignal<string>()
  const [otpError, setOtpError] = createSignal<string>()
  const [busy, setBusy] = createSignal(false)

  const currentPhone = () => profile.data()?.phone || profile.data()?.customerCode || ''
  const otpSent = () => !!sentTo() && normalizeVnPhone(tel()) === sentTo()

  const send = async (resend: boolean) => {
    const p = profile.data()
    if (!p) return toast('error', t('ACCOUNT_MISSING_USER_M'))
    const err = validateNewPhone(tel(), currentPhone())
    if (err === 'ACCOUNT_NEW_PHONE_SAME_M') return toast('error', t(err))
    if (err) return setTelError(err)
    const value = normalizeVnPhone(tel())
    setBusy(true)
    try {
      await withOverlayLoading(() => requestPhoneChange(p.id, value))
      if (!resend) setOtp('')
      setOtpError(undefined)
      setSentTo(value)
      countdown.start(OTP_RESEND_SECONDS)
      toast('success', t('ACCOUNT_OTP_SENT_M'))
    } catch (e) {
      toast('error', t('ACCOUNT_OTP_SEND_FAILED_M', { message: authErrorMessage(e) }))
    } finally {
      setBusy(false)
    }
  }

  const confirm = async () => {
    const p = profile.data()
    if (!p) return toast('error', t('ACCOUNT_MISSING_USER_M'))
    const err = validateOtp(otp())
    setOtpError(err)
    if (err) return
    const [value, code] = [sentTo(), otp()]
    setBusy(true)
    try {
      await withOverlayLoading(() => confirmPhoneChange(p.id, value, code))
      markProfileChanged()
      toast('success', t('ACCOUNT_PHONE_CHANGED_M'))
      stack.pop()
    } catch (e) {
      toast('error', t('ACCOUNT_PHONE_CHANGE_FAILED_M', { message: authErrorMessage(e) }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <ScreenHeader />
      <div class="screen account-otp">
        <div class="account-otp-head">
          <Img
            class="account-form-art"
            src={img('ACCOUNT_CHANGE_PHONE_ICON_M')}
            eager
            fallback={
              <span class="account-form-icon" aria-hidden="true">
                <Smartphone size={28} strokeWidth={1.75} />
              </span>
            }
          />
          <h2 class="account-otp-title">{t('ACCOUNT_NEW_PHONE_TITLE_M')}</h2>
          <p class="account-otp-desc">
            <Show when={otpSent()} fallback={t('ACCOUNT_NEW_PHONE_DESC_M')}>
              {t('AUTH_OTP_DESC_M')}
            </Show>
          </p>
        </div>
        <TextField
          floating
          type="tel"
          inputmode="numeric"
          autocomplete="tel"
          label={t('ACCOUNT_NEW_PHONE_M')}
          value={tel()}
          error={telError() && t(telError()!)}
          onInput={(v) => {
            setTel(v)
            setTelError(undefined)
          }}
        />
        <Show when={otpSent()}>
          <OtpField
            label={t('ACCOUNT_OTP_LABEL_M')}
            value={otp()}
            error={otpError() && t(otpError()!)}
            disabled={busy()}
            autofocus
            onInput={(v) => {
              setOtp(v)
              setOtpError(undefined)
            }}
          />
          <OtpHelp seconds={countdown.seconds()} disabled={busy()} onResend={() => void send(true)} />
        </Show>
        <Button size="large" block gradient disabled={busy() || (!profile.data() && profile.loading())} onClick={() => (otpSent() ? confirm() : send(false))}>
          {otpSent() ? t('COMMON_CONFIRM_M') : t('ACCOUNT_SEND_OTP_M')}
        </Button>
      </div>
    </>
  )
}
