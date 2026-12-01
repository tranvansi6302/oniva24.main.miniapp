import { Show, type JSX } from 'solid-js'
import Spinner from './Spinner'
import './google-sign-in-button.css'

/**
 * Nút "Đăng nhập bằng Google" theo Sign in with Google Branding Guidelines (bản sáng, dạng viên / pill):
 * nền trắng, viền 1px #747775 nằm trong, chữ #1F1F1F Roboto 500 14/20 giãn 0.25px, cao 44px, đệm 16px, logo "G" gốc 20px cách chữ 12px,
 * bo tròn hẳn. Nhấn: phủ #1F1F1F 12%; tắt: nền trắng 38%, viền 12%, chữ 38%.
 * Không đổi màu / logo / câu chữ ngoài mẫu của Google (bản tiếng Việt: "Đăng nhập bằng Google"): sai quy định có thể bị
 * từ chối khi Google xác minh OAuth. Số đo nằm trong tokens.css (--app-google-*), là thông số của Google, không theo token app.
 */
export default function GoogleSignInButton(p: { label: string; loading?: boolean; onClick?: () => void; class?: string }) {
  return (
    <button type="button" class={`ui-google-btn ${p.class ?? ''}`} disabled={p.loading} aria-busy={p.loading} onClick={() => p.onClick?.()}>
      <span class="ui-google-btn-icon">
        <Show when={!p.loading} fallback={<Spinner size={18} />}>
          <GoogleG />
        </Show>
      </span>
      <span class="ui-google-btn-label">{p.label}</span>
    </button>
  )
}

/** Logo "G" bốn màu chính thức của Google (đúng màu thương hiệu Google, ngoại lệ có chủ đích của bảng màu app). */
const GoogleG = (): JSX.Element => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
)
