import type { ServiceCatalog } from '@/shared/catalog/types'
import type { SearchSort, ServiceSearchResult } from '@/features/services/types'

// như fold() của oniva-design; không import thư viện giao diện để hàm chạy được trong test node (không có window)
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')

/**
 * Kết quả tìm kiếm: chỉ dịch vụ con đang hoạt động, khớp từ khoá (không phân biệt dấu) theo tên, mô tả
 * hoặc tên danh mục gốc; gắn tên danh mục và xếp theo tên (mặc định A → Z).
 */
export const buildSearchResults = (
  services: readonly ServiceCatalog[],
  categories: readonly ServiceCatalog[],
  query: string,
  sort: SearchSort,
): ServiceSearchResult[] => {
  const parents = new Map(categories.map((c) => [c.id, c]))
  const q = fold(query.trim())
  const results = services
    .filter((s) => s.active && s.parentId)
    .map((s) => {
      const parent = parents.get(s.parentId ?? '')
      return { ...s, icon: s.icon || (parent?.icon ?? ''), categoryName: parent?.name ?? '' }
    })
    .filter((s) => !q || fold(`${s.name}\n${s.description}\n${s.categoryName}`).includes(q))
  results.sort((a, b) => a.name.localeCompare(b.name, 'vi'))
  if (sort === 'nameDesc') results.reverse()
  return results
}
