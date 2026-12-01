import { splitProps, type ComponentProps } from 'solid-js'
import { TextField as HomeBookingTextField } from 'homebooking-design'
import EyeIcon from '@/shared/ui/EyeIcon'
import './field.css'

/**
 * Ô nhập của app, kế thừa TextField của homebooking-design (giữ nguyên prop: label, value, placeholder, type, icon, right, left,
 * error, hint, disabled, clearable, multiline, rows, maxLength, inputmode, enterkeyhint, onInput, onEnter…).
 * Format chung trong field.css: nhãn trên ô, viền mảnh, focus màu chính, lỗi đỏ. Mật khẩu: nút con mắt sẵn.
 *
 *   <TextField label="Email" icon="user" right={<Icon name="mail" />} value={…} onInput={…} />
 *   <TextField label="Mật khẩu" type="password" value={…} onInput={…} />
 *   <TextField label="Ghi chú" multiline rows={4} maxLength={300} value={…} onInput={…} />
 */
export default function TextField(p: ComponentProps<typeof HomeBookingTextField>) {
  const [own, rest] = splitProps(p, ['class', 'reveal'])
  return (
    <HomeBookingTextField
      {...rest}
      reveal={own.reveal ?? ((shown) => <EyeIcon off={shown} />)}
      class={`app-field ${own.class ?? ''}`}
    />
  )
}
