import { Dynamic } from 'solid-js/web'
import { t } from '@/core/i18n/i18n'
import { orderKind } from '@/shared/bookings/order-kind'
import { ORDER_LOOK } from '@/shared/bookings/order-look'
import type { LocalBooking } from '@/shared/bookings/types'
import './order.css'

/** Nhãn loại đơn (icon + tên, màu riêng từng loại). */
export default function OrderKindBadge(p: { booking: LocalBooking }) {
  const look = () => ORDER_LOOK[orderKind(p.booking)]
  return (
    <span class={`order-badge is-${look().tone}`}>
      <Dynamic component={look().icon} size={14} stroke-width={2} aria-hidden="true" />
      {t(`ORDER_${orderKind(p.booking).toUpperCase()}_LABEL_M`)}
    </span>
  )
}
