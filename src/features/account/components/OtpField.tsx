import { Show } from 'solid-js'
import OtpInput from '@/shared/ui/OtpInput'
import '@/features/account/account.css'

/** Một ô mã OTP 6 số có nhãn và câu lỗi bên dưới. */
export default function OtpField(p: { label: string; value: string; error?: string; disabled?: boolean; autofocus?: boolean; onInput: (v: string) => void }) {
  return (
    <div class="account-otp-field">
      <span class="account-otp-label">{p.label}</span>
      <OtpInput value={p.value} length={6} autofocus={p.autofocus} error={!!p.error} disabled={p.disabled} onInput={(v) => p.onInput(v)} />
      <Show when={p.error}>
        <span class="account-otp-error">{p.error}</span>
      </Show>
    </div>
  )
}
