import Icon from '@/shared/ui/Icon'
import './LocationPill.css'

/** Viên chọn khu vực trên đầu trang. */
export default function LocationPill(p: { label: string; onPress: () => void }) {
  return (
    <button type="button" class="ui-location" onClick={() => p.onPress()}>
      <Icon name="map-pin" size={14} color="var(--app-primary)" />
      <span class="ui-location-text">{p.label}</span>
      <Icon name="chevron-down" size={12} color="currentColor" />
    </button>
  )
}
