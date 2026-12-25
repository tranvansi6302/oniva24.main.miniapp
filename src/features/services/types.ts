import type { ServiceCatalog } from '@/shared/catalog/types'

/** Banner quảng cáo tĩnh ở tab Dịch vụ. */
export type ServicesBanner = { id: string; image: string; titleKey: string }

/** Cách xếp kết quả tìm kiếm dịch vụ. */
export type SearchSort = 'default' | 'nameAsc' | 'nameDesc'

/** Một kết quả tìm kiếm: dịch vụ con kèm tên danh mục gốc. */
export type ServiceSearchResult = ServiceCatalog & { categoryName: string }
