import Card from '@/shared/ui/Card'

/** Ô nhỏ nền xám: nhãn trên, giá trị đậm một dòng (khách hàng, số điện thoại). */
export default function InfoCell(p: { label: string; value: string }) {
  return (
    <Card sub class="booking-info-cell">
      <span class="booking-info-label">{p.label}</span>
      <span class="booking-info-strong">{p.value}</span>
    </Card>
  )
}
