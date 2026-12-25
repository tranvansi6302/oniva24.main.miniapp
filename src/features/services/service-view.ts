import { getServiceCatalog, listServiceCategories } from '@/shared/catalog/api'
import { isSamplePartner } from '@/shared/partners/sample'
import { SAMPLE_REVIEWS, type Review } from '@/shared/partners/reviews'
import { findSampleService } from '@/shared/partners/sample-services'

/** Dữ liệu màn chi tiết dịch vụ; giá, thời lượng, đánh giá chưa có API nên chỉ dịch vụ mẫu có. */
export type ServiceView = {
  name: string
  /** Dòng phụ dưới tên (thời lượng, số người). */
  sub: string
  /** Giới thiệu; rỗng thì ẩn section. */
  intro: string
  content: string
  icon: string
  price?: number
  rating?: number
  reviews: Review[]
}

const SAMPLE_INTRO = 'Nhân viên được đào tạo, đến đúng hẹn, làm gọn gàng và báo giá rõ ràng trước khi thực hiện.'

const SAMPLE_CONTENT =
  '<ul><li>Khảo sát và báo giá trước khi làm</li><li>Mang đầy đủ dụng cụ, vật tư cần thiết</li><li>Dọn gọn khu vực sau khi hoàn thành</li><li>Bảo hành dịch vụ trong 7 ngày</li></ul>'

export const loadServiceView = async (id: string): Promise<ServiceView> => {
  if (isSamplePartner(id)) {
    const s = findSampleService(id)
    if (!s) throw new Error('not found')
    return { name: s.name, sub: s.meta, intro: SAMPLE_INTRO, content: SAMPLE_CONTENT, icon: s.icon, price: s.price, rating: s.rating, reviews: SAMPLE_REVIEWS }
  }
  const s = await getServiceCatalog(id)
  // dịch vụ con chưa có icon riêng thì dùng icon danh mục cha, giống lưới bên ngoài
  const parents = !s.icon && s.parentId ? await listServiceCategories().catch(() => []) : []
  const icon = s.icon || (parents.find((c) => c.id === s.parentId)?.icon ?? '')
  return { name: s.name, sub: '', intro: s.description, content: s.content, icon, reviews: [] }
}
