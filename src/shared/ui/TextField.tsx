import { splitProps, type ComponentProps } from 'solid-js'
import { TextField as OnivaTextField } from 'oniva-design'
import EyeIcon from '@/shared/ui/EyeIcon'
import './field.css'

/**
 * Ô nhập của app, kế thừa TextField của oniva-design (giữ nguyên prop: label, value, placeholder, type, icon, right, left,
 * error, hint, disabled, clearable, multiline, rows, maxLength, inputmode, enterkeyhint, onInput, onEnter…).
 * `floating`: nhãn nằm trong ô như chữ gợi ý, bấm vào ô hoặc đã nhập thì nhỏ lại và nhảy lên viền trên (dùng ở màn đăng nhập).
 * Format chung trong field.css: nhãn trên ô, viền mảnh, focus màu chính, lỗi đỏ. Mật khẩu: nút con mắt sẵn.
 *
 *   <TextField label="Email" icon="user" right={<Icon name="mail" />} value={…} onInput={…} />
 *   <TextField label="Mật khẩu" type="password" value={…} onInput={…} />
 *   <TextField label="Ghi chú" multiline rows={4} maxLength={300} value={…} onInput={…} />
 */
export default function TextField(p: ComponentProps<typeof OnivaTextField> & { floating?: boolean }) {
  const [own, rest] = splitProps(p, ['class', 'reveal', 'floating'])
  return (
    <OnivaTextField
      {...rest}
      reveal={own.reveal ?? ((shown) => <EyeIcon off={shown} />)}
      class={`app-field ${own.floating ? 'is-floating' : ''} ${own.floating && p.value ? 'has-value' : ''} ${own.class ?? ''}`}
    />
  )
}
