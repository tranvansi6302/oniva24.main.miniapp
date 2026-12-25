import BedDouble from 'lucide-solid/icons/bed-double'
import BriefcaseBusiness from 'lucide-solid/icons/briefcase-business'
import Megaphone from 'lucide-solid/icons/megaphone'
import Motorbike from 'lucide-solid/icons/motorbike'
import Package from 'lucide-solid/icons/package'
import ShoppingBag from 'lucide-solid/icons/shopping-bag'
import Utensils from 'lucide-solid/icons/utensils'
import Wrench from 'lucide-solid/icons/wrench'
import { img } from '@/core/assets/image-map'
import type { OrderKind } from '@/shared/bookings/types'

type Tone = 'primary' | 'accent' | 'warning' | 'success' | 'info'

/** Mỗi loại đơn một icon, màu và ảnh đầu màn riêng. */
export const ORDER_LOOK: Record<OrderKind, { icon: typeof Wrench; tone: Tone; image: string }> = {
  service: { icon: Wrench, tone: 'info', image: img('COMMON_HEADER_BG_M') },
  ride: { icon: Motorbike, tone: 'primary', image: img('MARKET_HEADER_RIDE_M') },
  delivery: { icon: Package, tone: 'accent', image: img('MARKET_HEADER_DELIVERY_M') },
  food: { icon: Utensils, tone: 'warning', image: img('MARKET_HEADER_FOOD_M') },
  ocop: { icon: ShoppingBag, tone: 'success', image: img('MARKET_HEADER_OCOP_M') },
  stay: { icon: BedDouble, tone: 'info', image: img('MARKET_HEADER_STAY_M') },
  job: { icon: BriefcaseBusiness, tone: 'success', image: img('MARKET_HEADER_JOB_M') },
  ads: { icon: Megaphone, tone: 'accent', image: img('MARKET_HEADER_ADS_M') },
  post: { icon: Megaphone, tone: 'primary', image: img('MARKET_HEADER_ADS_M') },
}
