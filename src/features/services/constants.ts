import { img } from '@/core/assets/image-map'
import type { ServicesBanner } from '@/features/services/types'

const banner1 = img('SERVICES_BANNER_1_M')
const banner3 = img('SERVICES_BANNER_3_M')
const banner4 = img('SERVICES_BANNER_4_M')

/** Tạm ẩn nút chọn khu vực ở tab Dịch vụ và màn danh mục; bật lại bằng `true`. */
export const SHOW_LOCATION: boolean = false

/** Số danh mục mỗi trang của slider danh mục (2 hàng × 4 cột). */
export const CATEGORIES_PER_PAGE = 8

/** Chờ ngừng gõ bấy nhiêu ms mới tìm. */
export const SEARCH_DEBOUNCE_MS = 450

/** Chưa có API banner: ảnh quảng cáo cố định. */
export const SERVICES_BANNERS: ServicesBanner[] = [
  { id: 'banner-1', image: banner1, titleKey: 'SERVICES_BANNER_TITLE_M' },
  { id: 'banner-3', image: banner3, titleKey: 'SERVICES_BANNER_TITLE_M' },
  { id: 'banner-4', image: banner4, titleKey: 'SERVICES_BANNER_TITLE_M' },
]

/** Từ khoá gợi ý ở màn Tìm kiếm (chưa có API thống kê). */
// 'Xét nghiệm' tạm ẩn khi gửi kiểm duyệt cửa hàng (dịch vụ y tế)
export const POPULAR_SEARCHES = ['Dọn nhà', 'Thú cưng', 'Makeup', 'Tắm bé', 'Giao hàng']
