import { img } from '@/core/assets/image-map'
import type { Partner } from '@/shared/partners/types'

const logo1 = img('PARTNERS_SAMPLE_LOGO_1_M')
const logo2 = img('PARTNERS_SAMPLE_LOGO_2_M')
const logo3 = img('PARTNERS_SAMPLE_LOGO_3_M')
const logo4 = img('PARTNERS_SAMPLE_LOGO_4_M')

/** Đối tác MẪU để xem giao diện khi chưa đăng nhập hoặc server chưa trả dữ liệu. Có dữ liệu thật đủ thì xoá file này. */
const sample = (id: number, avatar: string, name: string, rating: number, reviewCount: number, location: string, serviceCount: number): Partner => ({
  id: `sample-${id}`,
  name,
  avatar,
  code: '',
  rating,
  reviewCount,
  distance: 0,
  location,
  serviceCount,
  receiveRadiusKm: 10,
  available: true,
  approved: true,
})

export const SAMPLE_PARTNERS: Partner[] = [
  sample(1, logo1, 'Dọn dẹp Nhà Bóng Loáng', 4.9, 1240, 'Quận 1, Bến Nghé', 4),
  sample(2, logo2, 'Điện nước Tia Chớp Nhỏ', 4.8, 860, 'Quận 3, Võ Thị Sáu', 4),
  sample(3, logo3, 'Mẹ và Bé Nôi Êm Ả', 4.8, 530, 'Quận 7, Tân Phong', 4),
  sample(4, logo4, 'Làm đẹp Nụ Chúm Chím', 4.7, 410, 'Bình Thạnh, Thạnh Mỹ Tây', 4),
]

export const isSamplePartner = (id: string) => id.startsWith('sample-')
