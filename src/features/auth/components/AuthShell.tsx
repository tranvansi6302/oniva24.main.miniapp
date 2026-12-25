import Img from '@/shared/ui/Img'
import { img } from '@/core/assets/image-map'
import { Show, type JSX } from 'solid-js'
import { useStack } from 'oniva-design'
import ArrowLeft from 'lucide-solid/icons/arrow-left'
import { t } from '@/core/i18n/i18n'

const logo = img('COMMON_LOGO_M')
import '@/features/auth/auth.css'

/**
 * Khung các màn đăng nhập / đăng ký / quên mật khẩu: dải thương hiệu (đỏ → cam) phía trên, tấm trắng bo góc đè lên chứa tiêu đề + form.
 * `back`: hiện nút quay lại ở góc dải (màn push). `compact`: dải thấp hơn cho form nhiều ô. `icon`: icon đặt trên tiêu đề thay cho logo (màn OTP, quên mật khẩu). Bàn phím mở thì không đẩy / cuộn gì thêm.
 */
export default function AuthShell(p: {
  title: string
  subtitle?: string
  back?: boolean
  compact?: boolean
  icon?: JSX.Element
  art?: string
  children: JSX.Element
}) {
  const stack = useStack()
  return (
    <div class="auth-screen" classList={{ 'auth-screen-compact': p.compact }}>
      <header class="auth-hero">
        <Show when={p.back}>
          <button type="button" class="auth-back" aria-label={t('AUTH_BACK_M')} onClick={() => stack.pop()}>
            <ArrowLeft size={28} strokeWidth={1.5} />
          </button>
        </Show>
        <Show when={p.icon} fallback={<img class="auth-logo" src={logo} alt="Oniva24" width="64" height="64" />}>
          <Img
            class="auth-art"
            src={p.art}
            eager
            fallback={
              <span class="auth-icon" aria-hidden="true">
                {p.icon}
              </span>
            }
          />
        </Show>
      </header>
      <main class="auth-sheet">
        <h1 class="auth-title">{p.title}</h1>
        <Show when={p.subtitle}>
          <p class="auth-subtitle">{p.subtitle}</p>
        </Show>
        {p.children}
      </main>
    </div>
  )
}
