import { Show } from 'solid-js'
import Icon from '@/shared/ui/Icon'

/** Dòng thông tin có icon: nhãn nhỏ (tuỳ chọn) trên giá trị. */
export default function InfoRow(p: { icon: string; label?: string; value: string }) {
  return (
    <div class="booking-info-row">
      <Icon name={p.icon} size={16} color="currentColor" />
      <div class="booking-info-row-text">
        <Show when={p.label}>
          <span class="booking-info-label">{p.label}</span>
        </Show>
        <span class="booking-info-value">{p.value}</span>
      </div>
    </div>
  )
}
