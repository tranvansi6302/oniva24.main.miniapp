import Tag from '@/shared/ui/Tag'
import { t } from '@/core/i18n/i18n'
import type { LocalBookingStatus } from '@/shared/bookings/types'

const STATUS: Record<LocalBookingStatus, { key: string; tone: 'warning' | 'primary' | 'success' | 'danger' }> = {
  pending: { key: 'ACTIVITY_STATUS_PENDING_M', tone: 'warning' },
  confirmed: { key: 'ACTIVITY_TL_CONFIRMED_M', tone: 'primary' },
  done: { key: 'ACTIVITY_STATUS_DONE_M', tone: 'success' },
  cancelled: { key: 'ACTIVITY_STATUS_CANCELLED_M', tone: 'danger' },
}

/** Nhãn trạng thái lịch đặt (chữ lấy theo ngôn ngữ, không lưu trong dữ liệu). */
export default function BookingStatusTag(p: { status: LocalBookingStatus }) {
  return (
    <Tag tone={STATUS[p.status].tone} size="small" class="activity-status">
      {t(STATUS[p.status].key)}
    </Tag>
  )
}
