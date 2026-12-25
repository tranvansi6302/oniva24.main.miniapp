import { t } from '@/core/i18n/i18n'
import type { LocalBooking, OrderKind } from '@/shared/bookings/types'

/** Tên đơn cũ bắt đầu bằng nhãn hành động ("Đặt món · …"), dùng để đoán loại khi bản lưu chưa có `kind`. */
const TITLE_KEYS: [string, OrderKind][] = [
  ['MARKET_TRIP_RIDE_M', 'ride'],
  ['MARKET_TRIP_DELIVERY_M', 'delivery'],
  ['MARKET_ACTION_FOOD_M', 'food'],
  ['MARKET_ACTION_OCOP_M', 'ocop'],
  ['MARKET_ACTION_STAY_M', 'stay'],
  ['MARKET_ACTION_JOB_M', 'job'],
  ['MARKET_ACTION_ADS_M', 'ads'],
  ['MARKET_POST_AD_M', 'post'],
]

export const orderKind = (b: Pick<LocalBooking, 'kind' | 'serviceName'>): OrderKind =>
  b.kind ?? TITLE_KEYS.find(([key]) => b.serviceName.startsWith(`${t(key)} ·`))?.[1] ?? 'service'

/** Chữ theo loại đơn: key `ORDER_<LOẠI>_<PHẦN>_M`. */
export const orderText = (b: Pick<LocalBooking, 'kind' | 'serviceName'>, part: string) => t(`ORDER_${orderKind(b).toUpperCase()}_${part}_M`)
