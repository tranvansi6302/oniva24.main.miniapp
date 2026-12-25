import { CATEGORY_ICONS } from '@/shared/catalog/icons'
import type { ServiceCatalog, ServiceCatalogQuery } from '@/shared/catalog/types'

/** Danh mục dự phòng khi không gọi được server: vẫn xem và đặt lịch được. */
const GROUPS: [code: string, name: string, services: string[]][] = [
  ['HOME_CLEAN', 'Vệ sinh & Tiện ích', ['Dọn nhà theo giờ', 'Tổng vệ sinh nhà cửa', 'Giặt sofa, nệm, rèm']],
  ['TECH_HOME', 'Kỹ thuật & Điện nước', ['Sửa điện nước', 'Vệ sinh máy lạnh', 'Sửa máy giặt']],
  ['BEAUTY_HOME', 'Làm đẹp & Styling', ['Cắt tóc tại nhà', 'Trang điểm', 'Làm móng']],
  ['MOM_BABY', 'Mẹ & Bé', ['Tắm bé tại nhà', 'Trông trẻ theo giờ']],
  ['DELIVERY', 'Vận chuyển & Logistics', ['Chuyển nhà trọn gói', 'Thuê xe tải nhỏ']],
]

const entry = (id: number, name: string, code: string, parentId?: number): ServiceCatalog => ({
  id: String(id),
  parentId: parentId ? String(parentId) : undefined,
  code,
  name,
  description: '',
  content: '',
  icon: CATEGORY_ICONS[code] ?? '',
  active: true,
})

export const SAMPLE_CATALOG: ServiceCatalog[] = GROUPS.flatMap(([code, name, services], i) => {
  const id = 9000 + (i + 1) * 100
  return [entry(id, name, code), ...services.map((s, j) => entry(id + j + 1, s, code, id))]
})

/** Lọc như server: theo danh mục cha ('0' = gốc), chỉ dịch vụ con, từ khoá. */
export const filterSampleCatalog = (q: ServiceCatalogQuery): ServiceCatalog[] => {
  const keyword = q.search?.trim().toLocaleLowerCase('vi') ?? ''
  return SAMPLE_CATALOG.filter(
    (x) =>
      (q.parentId === undefined || (x.parentId ?? '0') === q.parentId) &&
      (!q.onlyChildren || !!x.parentId) &&
      (!keyword || x.name.toLocaleLowerCase('vi').includes(keyword)),
  )
}
