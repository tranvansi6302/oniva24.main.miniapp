import { Show } from 'solid-js'
import LinkButton from '@/shared/ui/LinkButton'
import { t } from '@/core/i18n/i18n'
import '@/features/account/account.css'

/** Dưới ô OTP: "Chưa nhận được mã?" + đếm ngược / nút gửi lại (cùng kiểu màn OTP đăng nhập). */
export default function OtpHelp(p: { seconds: number; disabled: boolean; onResend: () => void }) {
  return (
    <>
      <div class="account-otp-resend">
        <span>{t('AUTH_OTP_NOT_RECEIVED_M')}</span>
        <Show
          when={p.seconds > 0}
          fallback={
            <LinkButton tone="primary" disabled={p.disabled} onClick={() => p.onResend()}>
              {t('AUTH_RESEND_M')}
            </LinkButton>
          }
        >
          <span class="account-otp-wait">{t('AUTH_RESEND_IN_M', { n: p.seconds })}</span>
        </Show>
      </div>
    </>
  )
}
