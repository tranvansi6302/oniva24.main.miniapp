import { Show } from 'solid-js'
import LinkButton from '@/shared/ui/LinkButton'
import { t } from '@/core/i18n/i18n'
import '@/features/auth/auth.css'

/** Dưới ô OTP: đang chờ thì hiện chữ "Gửi lại sau 57s" (mờ); hết giờ thì thành nút "Gửi lại". */
export default function ResendTimer(p: { seconds: number; disabled?: boolean; onResend: () => void }) {
  return (
    <Show
      when={p.seconds > 0}
      fallback={
        <LinkButton tone="primary" disabled={p.disabled} onClick={() => p.onResend()}>
          {t('AUTH_RESEND_M')}
        </LinkButton>
      }
    >
      <span class="auth-resend-wait">{t('AUTH_RESEND_IN_M', { n: p.seconds })}</span>
    </Show>
  )
}
