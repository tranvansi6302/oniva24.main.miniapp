import { Show } from 'solid-js'
import CalendarDays from 'lucide-solid/icons/calendar-days'
import CircleDot from 'lucide-solid/icons/circle-dot'
import MapPin from 'lucide-solid/icons/map-pin'
import ReceiptText from 'lucide-solid/icons/receipt-text'
import { t } from '@/core/i18n/i18n'
import { orderKind, orderText } from '@/shared/bookings/order-kind'
import OrderKindBadge from '@/shared/bookings/OrderKindBadge'
import type { LocalBooking } from '@/shared/bookings/types'
import BookingStatusTag from '@/features/activity/components/BookingStatusTag'
import BookingThumb from '@/features/activity/components/BookingThumb'
import { formatDay, scheduleText } from '@/features/activity/schedule'

/**
 * Một đơn ở Hoạt động. Đặt xe / giao hàng hiện lộ trình hai điểm; lưu trú hiện ngày nhận phòng;
 * món / hàng / phòng kèm dòng tóm tắt (số lượng, tạm tính).
 */
export default function ActivityRow(p: { booking: LocalBooking; onOpen: () => void }) {
  const kind = () => orderKind(p.booking)
  const route = () => (kind() === 'ride' || kind() === 'delivery' ? p.booking.address.split(' → ') : [])
  const when = () =>
    kind() === 'stay' ? t('ACTIVITY_CHECKIN_M', { day: formatDay(p.booking.date) }) : scheduleText(p.booking, t('ACTIVITY_BOOK_NOW_M'), ' · ')

  return (
    <button type="button" class="activity-row" onClick={() => p.onOpen()}>
      <OrderKindBadge booking={p.booking} />
      <span class="activity-row-top">
        <BookingThumb src={p.booking.serviceImage} kind={p.booking.kind} icon={p.booking.icon} alt={p.booking.serviceName} />
        <span class="activity-row-text">
          <span class="activity-name">{p.booking.serviceName}</span>
          <span class="activity-row-sub">{t('ACTIVITY_ORDER_ID_M', { id: p.booking.id })}</span>
        </span>
        <BookingStatusTag status={p.booking.status} />
      </span>
      <span class="activity-row-line">
        <CalendarDays size={15} strokeWidth={1.75} aria-hidden="true" />
        {when()}
      </span>
      <Show
        when={route().length === 2}
        fallback={
          <span class="activity-row-line">
            <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
            <span class="activity-row-address">{p.booking.address}</span>
          </span>
        }
      >
        <span class="activity-row-line">
          <CircleDot size={15} strokeWidth={1.75} aria-hidden="true" />
          <span class="activity-row-address">{route()[0]}</span>
        </span>
        <span class="activity-row-line">
          <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
          <span class="activity-row-address">{route()[1]}</span>
        </span>
      </Show>
      <Show when={kind() !== 'service' && p.booking.conditionNote}>
        <span class="activity-row-line">
          <ReceiptText size={15} strokeWidth={1.75} aria-hidden="true" />
          <span class="activity-row-address">{p.booking.conditionNote}</span>
        </span>
      </Show>
      <Show when={p.booking.status === 'pending'}>
        <span class="activity-row-note">{orderText(p.booking, 'PENDING_DESC')}</span>
      </Show>
    </button>
  )
}
