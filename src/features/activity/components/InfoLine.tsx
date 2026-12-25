import Icon from '@/shared/ui/Icon'

/** Dòng icon màu nhấn + chữ (ngày giờ, địa chỉ). */
export default function InfoLine(p: { icon: string; text: string }) {
  return (
    <div class="activity-line">
      <Icon name={p.icon} size={16} color="currentColor" />
      <span>{p.text}</span>
    </div>
  )
}
