import Img from '@/shared/ui/Img'
import { img } from '@/core/assets/image-map'
import { createSignal, Show } from 'solid-js'
import { toast, useStack } from 'oniva-design'
import Mail from 'lucide-solid/icons/mail'
import { createQuery } from 'oniva-kit/cache/query'
import { authErrorMessage } from '@/shared/api-error'
import Button from '@/shared/ui/Button'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import TextField from '@/shared/ui/TextField'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { getMyProfile, myProfileKey } from '@/shared/user/api'
import { confirmEmailChange, requestEmailChange } from '@/features/account/api'
import OtpField from '@/features/account/components/OtpField'
import OtpHelp from '@/features/account/components/OtpHelp'
import { OTP_RESEND_SECONDS } from '@/features/account/constants'
import { createCountdown } from '@/shared/otp/otp-countdown'
import { markProfileChanged } from '@/features/account/state'
import { isValid, validateNewEmail, validateOtp, type FieldErrors } from '@/features/account/validation'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

/**
 * Đổi email hai bước: nhập email mới → gửi mã (một mã tới email hiện tại, một mã tới email mới) → nhập cả hai mã.
 * Sửa email sau khi đã gửi mã thì quay về bước gửi mã. Xong: làm mới hồ sơ và quay lại.
 */
export default function ChangeEmailScreen() {
  const stack = useStack()
  const profile = createQuery(myProfileKey, () => getMyProfile())
  const countdown = createCountdown()
  const [email, setEmail] = createSignal('')
  const [sentTo, setSentTo] = createSignal('')
  const [otp, setOtp] = createSignal('')
  const [newOtp, setNewOtp] = createSignal('')
  const [errors, setErrors] = createSignal<FieldErrors<'email' | 'otp' | 'newOtp'>>({})
  const [busy, setBusy] = createSignal(false)

  const currentEmail = () => profile.data()?.email ?? ''
  const otpSent = () => !!sentTo() && email().trim().toLowerCase() === sentTo().toLowerCase()
  const error = (key: 'email' | 'otp' | 'newOtp') => {
    const k = errors()[key]
    return k ? t(k) : undefined
  }

  const send = async (resend: boolean) => {
    const p = profile.data()
    if (!p) return toast('error', t('ACCOUNT_MISSING_USER_M'))
    const err = validateNewEmail(email(), currentEmail())
    if (err === 'ACCOUNT_NEW_EMAIL_SAME_M') return toast('error', t(err))
    if (err) return setErrors({ email: err })
    const value = email().trim()
    setBusy(true)
    try {
      await withOverlayLoading(() => requestEmailChange(p.id, value))
      if (!resend) {
        setOtp('')
        setNewOtp('')
      }
      setErrors({})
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
    const next = { otp: validateOtp(otp()), newOtp: validateOtp(newOtp()) }
    setErrors(next)
    if (!isValid(next)) return
    const [value, code, newCode] = [sentTo(), otp(), newOtp()]
    setBusy(true)
    try {
      await withOverlayLoading(() => confirmEmailChange(p.id, value, code, newCode))
      markProfileChanged()
      toast('success', t('ACCOUNT_EMAIL_CHANGED_M'))
      stack.pop()
    } catch (e) {
      toast('error', t('ACCOUNT_EMAIL_CHANGE_FAILED_M', { message: authErrorMessage(e) }))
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
            src={img('ACCOUNT_CHANGE_EMAIL_ICON_M')}
            eager
            fallback={
              <span class="account-form-icon" aria-hidden="true">
                <Mail size={28} strokeWidth={1.75} />
              </span>
            }
          />
          <h2 class="account-otp-title">{t('ACCOUNT_NEW_EMAIL_TITLE_M')}</h2>
          <p class="account-otp-desc">
            <Show when={otpSent()} fallback={t('ACCOUNT_NEW_EMAIL_DESC_M')}>
              {t('ACCOUNT_EMAIL_OTP_SENT_DESC_M')}
            </Show>
          </p>
        </div>
        <TextField
          floating
          type="email"
          inputmode="email"
          autocomplete="off"
          label={t('ACCOUNT_NEW_EMAIL_M')}
          value={email()}
          error={error('email')}
          onInput={(v) => {
            setEmail(v)
            setErrors((e) => ({ ...e, email: undefined }))
          }}
        />
        <Show when={otpSent()}>
          <OtpField
            label={t('ACCOUNT_OTP_CURRENT_EMAIL_M')}
            value={otp()}
            error={error('otp')}
            disabled={busy()}
            autofocus
            onInput={(v) => {
              setOtp(v)
              setErrors((e) => ({ ...e, otp: undefined }))
            }}
          />
          <OtpField
            label={t('ACCOUNT_OTP_NEW_EMAIL_M')}
            value={newOtp()}
            error={error('newOtp')}
            disabled={busy()}
            onInput={(v) => {
              setNewOtp(v)
              setErrors((e) => ({ ...e, newOtp: undefined }))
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
