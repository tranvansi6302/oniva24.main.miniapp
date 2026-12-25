import Img from '@/shared/ui/Img'
import { img } from '@/core/assets/image-map'
import { createSignal } from 'solid-js'
import { createStore } from 'solid-js/store'
import { toast, useStack } from 'oniva-design'
import { errorMessage } from 'oniva-kit/http/http-error'
import KeyRound from 'lucide-solid/icons/key-round'
import Button from '@/shared/ui/Button'
import TextField from '@/shared/ui/TextField'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { changePassword } from '@/features/account/api'
import type { PasswordDraft } from '@/features/account/types'
import { isValid, validatePassword, type FieldErrors } from '@/features/account/validation'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

/** Đổi mật khẩu: mật khẩu hiện tại, mật khẩu mới + xác nhận. Xong thì quay lại màn trước. */
export default function ChangePasswordScreen() {
  const stack = useStack()
  const [form, setForm] = createStore<PasswordDraft>({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = createSignal<FieldErrors<keyof PasswordDraft>>({})
  const [submitting, setSubmitting] = createSignal(false)

  const edit = (key: keyof PasswordDraft, value: string) => {
    setForm(key, value)
    setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const error = (key: keyof PasswordDraft) => {
    const k = errors()[key]
    return k ? t(k) : undefined
  }

  const submit = async () => {
    const next = validatePassword(form)
    setErrors(next)
    if (!isValid(next)) return toast('error', t('ACCOUNT_INVALID_FORM_M'))
    const userId = session()?.user?.id
    if (!userId) return toast('error', t('ACCOUNT_MISSING_USER_M'))
    const { oldPassword, newPassword } = form
    setSubmitting(true)
    try {
      await withOverlayLoading(() => changePassword(userId, oldPassword, newPassword))
      toast('success', t('ACCOUNT_PASSWORD_CHANGED_M'))
      stack.pop()
    } catch (e) {
      toast('error', t('ACCOUNT_PASSWORD_CHANGE_FAILED_M', { message: errorMessage(e) }))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div class="screen account-password">
        <div class="account-otp-head">
          <Img
            class="account-form-art"
            src={img('ACCOUNT_CHANGE_PASSWORD_ICON_M')}
            eager
            fallback={
              <span class="account-form-icon" aria-hidden="true">
                <KeyRound size={28} strokeWidth={1.75} />
              </span>
            }
          />
          <p class="account-otp-desc">{t('ACCOUNT_PASSWORD_HINT_M')}</p>
        </div>
        <div class="screen-form">
          <TextField
            floating
            type="password"
            autocomplete="current-password"
            label={t('ACCOUNT_OLD_PASSWORD_M')}
            value={form.oldPassword}
            error={error('oldPassword')}
            onInput={(v) => edit('oldPassword', v)}
          />
          <TextField
            floating
            type="password"
            autocomplete="new-password"
            label={t('ACCOUNT_NEW_PASSWORD_M')}
            value={form.newPassword}
            error={error('newPassword')}
            onInput={(v) => edit('newPassword', v)}
          />
          <TextField
            floating
            type="password"
            autocomplete="new-password"
            label={t('ACCOUNT_CONFIRM_PASSWORD_M')}
            value={form.confirmPassword}
            error={error('confirmPassword')}
            onInput={(v) => edit('confirmPassword', v)}
          />
        </div>
        <Button size="large" block gradient disabled={submitting()} onClick={submit}>
          {t('ACCOUNT_UPDATE_PASSWORD_M')}
        </Button>
      </div>
    </>
  )
}
