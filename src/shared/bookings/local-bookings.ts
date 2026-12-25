import { createRoot, createSignal } from 'solid-js'
import { getItem, setItem } from 'oniva-kit/cache/storage'
import type { LocalBooking, LocalBookingInput } from '@/shared/bookings/types'

const STORE_KEY = 'local-bookings'
const MAX_BOOKINGS = 20

const [revision, setRevision] = createRoot(() => createSignal(0))
/** Đổi mỗi lần có lịch mới: màn danh sách đọc trong key của createQuery để tải lại. */
export const localBookingsRevision = revision

const isBooking = (x: unknown): x is LocalBooking =>
  !!x && typeof x === 'object' && typeof (x as LocalBooking).id === 'string' && typeof (x as LocalBooking).serviceName === 'string'

/** Lịch đặt trên máy, mới nhất trước. */
export const listLocalBookings = async (): Promise<LocalBooking[]> => {
  const saved = await getItem<unknown>(STORE_KEY)
  return Array.isArray(saved) ? saved.filter(isBooking) : []
}

export const localBookingsKey = () => `local-bookings:${revision()}`

export const newBookingId = (now = Date.now()) => `HB${String(now).slice(-8)}`

/** Xoá tài khoản thì xoá luôn lịch đã đặt trên máy. */
export const clearLocalBookings = async () => {
  await setItem(STORE_KEY, [])
  setRevision((n) => n + 1)
}

/** Lưu lịch mới (giữ tối đa 20 lịch gần nhất). */
export const saveLocalBooking = async (input: LocalBookingInput): Promise<LocalBooking> => {
  const now = Date.now()
  const booking: LocalBooking = { ...input, id: newBookingId(now), status: 'pending', createdAt: now }
  await setItem(STORE_KEY, [booking, ...(await listLocalBookings())].slice(0, MAX_BOOKINGS))
  setRevision((n) => n + 1)
  return booking
}
