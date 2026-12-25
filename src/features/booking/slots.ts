/** Ngày (yyyy-MM-dd, theo giờ máy) và khung giờ 15 phút của lịch hẹn. */
const pad = (n: number) => String(n).padStart(2, '0')

/** Chỉ cho hẹn từ hôm nay tới bấy nhiêu ngày sau. */
export const BOOKING_DAYS_AHEAD = 30

/** 00:00, 00:15 … 23:45 */
export const TIME_SLOTS: readonly string[] = Array.from({ length: 96 }, (_, i) => `${pad(Math.floor(i / 4))}:${pad((i % 4) * 15)}`)

/** Date (giờ máy) → yyyy-MM-dd. */
export const toDateValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Hôm nay + `days` ngày, dạng yyyy-MM-dd. */
export const dateAfter = (days: number, now = new Date()) => toDateValue(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days))

/** Hôm nay chỉ còn các khung sau giờ hiện tại; ngày khác còn hết. */
export const isSlotAvailable = (date: string, slot: string, now = new Date()) => {
  if (date !== toDateValue(now)) return true
  const [h = 0, m = 0] = slot.split(':').map(Number)
  return h * 60 + m > now.getHours() * 60 + now.getMinutes()
}

/** Các mốc giờ hẹn hiện trên màn đặt lịch. */
export const BOOKING_TIMES: readonly string[] = ['08:00', '09:30', '11:00', '13:30', '15:00', '16:30', '18:00', '19:30']

export const availableSlots = (date: string, now = new Date()) => TIME_SLOTS.filter((s) => isSlotAvailable(date, s, now))

/** Giữ khung đã chọn nếu còn đặt được, không thì lấy khung sớm nhất còn trống ('' khi đã hết). */
export const pickSlot = (date: string, chosen: string, now = new Date()) =>
  chosen && isSlotAvailable(date, chosen, now) ? chosen : (TIME_SLOTS.find((s) => isSlotAvailable(date, s, now)) ?? '')

/** Đưa ngày về khoảng [min, max] (cùng dạng yyyy-MM-dd nên so chuỗi được). */
export const clampDate = (value: string, min: string, max: string) => (value < min ? min : value > max ? max : value)

/** yyyy-MM-dd → dd/MM/yyyy, tách chuỗi thay vì qua Date để khỏi lệch múi giờ. */
export const formatDay = (value: string) => {
  const [y, m, d] = value.split('-')
  return y && m && d ? `${d}/${m}/${y}` : value
}
