import { createSignal } from 'solid-js'
import { img, type ImageKey } from '@/core/assets/image-map'

/** iPad ngang / màn rộng (cùng mốc với các @media trong CSS). */
const query = typeof window === 'undefined' ? undefined : window.matchMedia?.('(min-width: 900px)')
const [wide, setWide] = createSignal(!!query?.matches)
query?.addEventListener('change', (e) => setWide(e.matches))

export type BannerName = 'ADS' | 'DELIVERY' | 'FOOD' | 'JOB' | 'OCOP' | 'RIDE' | 'STAY'

/** Banner theo bề ngang màn: màn rộng dùng bản ngang (tỉ lệ 2.8) để tràn hết viền mà không cắt chữ. */
export const bannerImage = (name: BannerName) => {
  const key: ImageKey = wide() ? `MARKET_BANNER_${name}_WIDE_M` : `MARKET_BANNER_${name}_M`
  return img(key)
}
