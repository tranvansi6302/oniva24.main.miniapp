import { orderKind } from '@/shared/bookings/order-kind'
import { ORDER_LOOK } from '@/shared/bookings/order-look'
import type { LocalBooking } from '@/shared/bookings/types'
import './order.css'

/** Ảnh đầu màn gửi xong, theo loại đơn; nút quay lại nổi trên ảnh (`app-top-art`). */
export default function OrderHero(p: { booking: LocalBooking }) {
  return <img class="order-hero app-top-art app-top-art-bleed" src={ORDER_LOOK[orderKind(p.booking)].image} alt="" draggable={false} />
}
