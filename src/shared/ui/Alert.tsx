import { splitProps, type ComponentProps } from 'solid-js'
import { Alert as HomeBookingAlert } from 'homebooking-design'
import { resolveIconName } from '@/core/icons/config-icons'
import './alert.css'

/** Loại hộp: quyết định màu icon và màu nút chính. */
export type AlertTone = 'primary' | 'success' | 'warning' | 'danger' | 'info'

const ICON: Record<AlertTone, string> = {
  primary: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  danger: 'alert-triangle',
  info: 'info',
}

/**
 * Hộp thông báo / xác nhận của app (kế thừa Alert của homebooking-design, giữ nguyên prop: visible, title, message, icon, actions,
 * onAction, onClose). Kiểu hiện đại: icon tròn tô đặc màu theo tone (chữ trắng), tiêu đề, nội dung; nút chính bo
 * tròn hẳn full ngang ở trên, nút "Huỷ" (style: 'cancel') là chữ xám bên dưới. CSS: alert.css, số đo --app-alert-*.
 *
 *   // xoá: có nút destructive → tự đỏ (icon + nút)
 *   <Alert visible={…} icon="trash" title="Xoá học sinh?" message="…"
 *     actions={[{ text: 'Huỷ', style: 'cancel' }, { text: 'Xác nhận', style: 'destructive' }]} onAction={…} onClose={…} />
 *   // xác nhận thường / thông báo: mặc định info (xanh dương)
 *   <Alert visible={…} icon="check-circle" title="Gửi đơn?" actions={[{ text: 'Huỷ', style: 'cancel' }, { text: 'Xác nhận' }]} … />
 *   // cảnh báo / thành công / thông tin: tone="warning" | "success" | "info" (icon mặc định theo tone)
 *   <Alert visible={…} tone="warning" title="Sắp hết hạn nộp" actions={[{ text: 'Đã hiểu' }]} … />
 *
 * Quy tắc chữ: popup hỏi lại (gửi, xoá, đăng xuất…) thì nút chính luôn ghi t('common.confirm') ("Xác nhận"),
 * việc cụ thể nằm ở tiêu đề ("Xoá học sinh?"). Popup chỉ báo tin: "Đã hiểu" / "Đóng".
 * Quy tắc màu: có nút `destructive` → danger (đỏ). Không thì theo `tone`, mặc định `info` (xanh dương).
 * Màu chính của app là đỏ, dễ bị đọc thành lỗi / nguy hiểm, nên KHÔNG dùng cho thông báo, xác nhận thường;
 * chỉ truyền `tone="primary"` khi thật sự muốn màu thương hiệu.
 */
export default function Alert(p: ComponentProps<typeof HomeBookingAlert> & { tone?: AlertTone }) {
  const [own, rest] = splitProps(p, ['tone', 'icon', 'iconColor', 'class'])
  const tone = (): AlertTone => (p.actions.some((a) => a.style === 'destructive') ? 'danger' : (own.tone ?? 'info'))
  return (
    <HomeBookingAlert
      {...rest}
      icon={resolveIconName(own.icon ?? ICON[tone()])}
      iconColor={own.iconColor ?? 'var(--app-on-accent)'}
      class={`app-alert tone-${tone()} ${own.class ?? ''}`}
    />
  )
}
