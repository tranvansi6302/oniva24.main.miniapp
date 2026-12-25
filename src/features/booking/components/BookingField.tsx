import { Show, type JSX } from 'solid-js'
import ChevronDown from 'lucide-solid/icons/chevron-down'
import Icon from '@/shared/ui/Icon'

/**
 * Ô bấm được, cùng dạng ô nhãn nổi của Select: có giá trị thì nhãn nhỏ đè lên viền trên; chưa có thì chỉ hiện chữ gợi ý (`value`, `empty`).
 * `picker`: mũi tên xuống như ô chọn; mặc định mũi tên phải (mở màn khác). `icon`: icon đứng đầu ô.
 */
export default function BookingField(p: {
  label: string
  value: string
  empty?: boolean
  picker?: boolean
  /** Giá trị dài: xuống dòng hiện đủ, ô cao theo chữ. */
  wrap?: boolean
  icon?: JSX.Element
  onClick?: (e: MouseEvent) => void
  onPointerDown?: () => void
}) {
  return (
    <button type="button" class="booking-field" classList={{ 'is-wrap': p.wrap }} onPointerDown={() => p.onPointerDown?.()} onClick={(e) => p.onClick?.(e)}>
      <Show when={!p.empty}>
        <span class="booking-field-label">{p.label}</span>
      </Show>
      <Show when={p.icon}>
        <span class="booking-field-icon">{p.icon}</span>
      </Show>
      <span class="booking-field-value" classList={{ 'is-empty': p.empty }}>
        {p.value}
      </span>
      {p.picker ? <ChevronDown size={18} /> : <Icon name="chevron-right" size={18} color="currentColor" />}
    </button>
  )
}
