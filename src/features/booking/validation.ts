import { isSlotAvailable, toDateValue } from '@/features/booking/slots'

/** Chỉ giữ chữ số: "090 123-4567" → "0901234567". */
export const normalizePhone = (v: string) => v.replace(/\D/g, '')

export type ContactInput = { name: string; phone: string; address: string }
export type ScheduleInput = { serviceId?: string; scheduled: boolean; date: string; slot: string }

/** Bước 1 (liên hệ, địa chỉ): key i18n của lỗi đầu tiên, hợp lệ thì undefined. */
export const validateContact = (x: ContactInput): string | undefined => {
  if (!x.name.trim()) return 'BOOKING_ERROR_NAME_M'
  const phone = normalizePhone(x.phone)
  if (!phone) return 'BOOKING_ERROR_PHONE_M'
  if (!/^\d{10}$/.test(phone)) return 'BOOKING_ERROR_PHONE_LENGTH_M'
  if (!x.address.trim()) return 'BOOKING_ERROR_ADDRESS_M'
  return undefined
}

/** Bước 2 (dịch vụ, lịch hẹn): key i18n của lỗi đầu tiên, hợp lệ thì undefined. "Đặt ngay" không cần ngày giờ. */
export const validateSchedule = (x: ScheduleInput, now = new Date()): string | undefined => {
  if (!x.serviceId) return 'BOOKING_ERROR_SERVICE_M'
  if (!x.scheduled) return undefined
  if (!x.date || !x.slot) return 'BOOKING_ERROR_SCHEDULE_M'
  if (x.date < toDateValue(now) || !isSlotAvailable(x.date, x.slot, now)) return 'BOOKING_ERROR_PAST_SLOT_M'
  return undefined
}
