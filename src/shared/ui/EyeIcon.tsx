import Icon from './Icon'

/**
 * Icon con mắt (hiện / ẩn mật khẩu) của bộ icon chung, nét mảnh. `off`: mắt gạch chéo (đang hiện mật khẩu → bấm để ẩn).
 * Màu theo `currentColor` (TextField đặt xám nhẹ qua field.css).
 */
export default function EyeIcon(p: { off?: boolean; size?: number; show?: string; hide?: string }) {
  return <Icon name={p.off ? (p.hide ?? 'DEMO_LOGIN_PASSWORD_HIDE_M') : (p.show ?? 'DEMO_LOGIN_PASSWORD_SHOW_M')} size={p.size ?? 22} color="currentColor" />
}
