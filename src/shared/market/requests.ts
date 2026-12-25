import { saveLocalBooking } from '@/shared/bookings/local-bookings'
import type { OrderKind } from '@/shared/bookings/types'
import type { ArtIcon } from '@/shared/ui/art-icons'

/** Một yêu cầu gửi cho ONIVA24 (đặt xe, đặt món, mua hàng, đặt phòng, ứng tuyển, đăng tin…). */
export type RequestInput = {
  kind?: OrderKind
  offerCode?: string
  /** Tên hiện ở tab Hoạt động, vd. "Đặt xe · Xe máy". */
  title: string
  name: string
  phone: string
  address: string
  note?: string
  image?: string
  icon?: ArtIcon
  /** yyyy-MM-dd; bỏ trống = hôm nay. */
  date?: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Chưa có API: lưu trên máy, hiện ở tab Hoạt động với trạng thái chờ ONIVA24 xác nhận. */
export const sendRequest = (r: RequestInput, now = new Date()) =>
  saveLocalBooking({
    kind: r.kind,
    offerCode: r.offerCode,
    serviceName: r.title,
    serviceImage: r.image,
    icon: r.icon,
    customerName: r.name.trim(),
    phone: r.phone.trim(),
    address: r.address.trim(),
    date: r.date || `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    timeSlot: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    conditionNote: r.note?.trim() ?? '',
    specialRequest: '',
  })

/** Số di động VN: 10 số bắt đầu bằng 0 (cho phép khoảng trắng). */
export const isPhone = (v: string) => /^0\d{9}$/.test(v.replace(/\s/g, ''))

export const formatVnd = (n: number) => `${n.toLocaleString('vi-VN')}đ`
