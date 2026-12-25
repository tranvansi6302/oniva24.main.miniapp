import type { LocalBooking } from '@/shared/bookings/types'

/** yyyy-MM-dd → dd/MM/yyyy, tách chuỗi thay vì qua Date để khỏi lệch múi giờ. */
export const formatDay = (value: string) => {
  const [y, m, d] = value.split('-')
  return y && m && d ? `${d}/${m}/${y}` : value
}

/** "dd/MM/yyyy • HH:mm"; lịch "Đặt ngay" (không có khung giờ) trả `bookNow`. */
export const scheduleText = (b: Pick<LocalBooking, 'date' | 'timeSlot'>, bookNow: string, separator = ' • ') =>
  b.timeSlot ? `${formatDay(b.date)}${separator}${b.timeSlot}` : bookNow
