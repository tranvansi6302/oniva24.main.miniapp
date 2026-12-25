import type { LucideIcon } from 'lucide-solid'
import BedDouble from 'lucide-solid/icons/bed-double'
import Motorbike from 'lucide-solid/icons/motorbike'
import Package from 'lucide-solid/icons/package'
import Utensils from 'lucide-solid/icons/utensils'
import type { ImageKey } from '@/core/assets/image-map'

/** Loại đơn dùng được mã. */
export type OfferKind = 'food' | 'delivery' | 'stay' | 'ride'

/** Mã ưu đãi (chưa có API: dữ liệu cố định). */
export type Offer = {
  code: string
  kind: OfferKind
  titleKey: string
  /** Điều kiện áp dụng (key i18n). */
  conditionKey: string
  /** Hạn sử dụng, dd/MM/yyyy. */
  expiry: string
  /** Icon nhóm (dùng khi ảnh chưa tải được). */
  icon: LucideIcon
  /** Ảnh nhóm. */
  art: ImageKey
}

const offer = (code: string, kind: OfferKind, titleKey: string, conditionKey: string, expiry: string, icon: LucideIcon, art: ImageKey): Offer => ({
  code,
  kind,
  titleKey,
  conditionKey,
  expiry,
  icon,
  art,
})

export const OFFERS: Offer[] = [
  offer('FOOD20', 'food', 'OFFER_FOOD_TITLE_M', 'OFFER_FOOD_CONDITION_M', '30/06/2027', Utensils, 'OFFER_FOOD_ICON_M'),
  offer('SHIP10', 'delivery', 'OFFER_SHIP_TITLE_M', 'OFFER_SHIP_CONDITION_M', '30/06/2027', Package, 'OFFER_DELIVERY_ICON_M'),
  offer('STAY10', 'stay', 'OFFER_STAY_TITLE_M', 'OFFER_STAY_CONDITION_M', '30/06/2027', BedDouble, 'OFFER_STAY_ICON_M'),
  offer('XE15', 'ride', 'OFFER_RIDE_TITLE_M', 'OFFER_RIDE_CONDITION_M', '30/06/2027', Motorbike, 'OFFER_RIDE_ICON_M'),
]
