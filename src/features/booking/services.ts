import type { ServiceCatalog } from '@/shared/catalog/types'
import type { BookingService, ServiceGroup } from '@/features/booking/types'

export const toBookingService = (x: ServiceCatalog): BookingService => ({ id: x.id, name: x.name, description: x.description, image: x.icon })

/** Dịch vụ con đang hoạt động gom theo danh mục gốc (giữ thứ tự backend), bỏ danh mục không có dịch vụ con. */
export const groupServices = (all: ServiceCatalog[]): ServiceGroup[] => {
  const active = all.filter((x) => x.active)
  return active
    .filter((x) => !x.parentId)
    .map((parent) => ({
      id: parent.id,
      name: parent.name,
      // dịch vụ con dùng icon của danh mục gốc (icon của app), không dùng icon server trả về
      items: active.filter((x) => x.parentId === parent.id).map((x) => ({ ...toBookingService(x), image: parent.icon })),
    }))
    .filter((g) => g.items.length > 0)
}

/** Lọc theo tên + mô tả, không phân biệt hoa thường. */
export const searchServices = (items: BookingService[], q: string) => {
  const s = q.trim().toLowerCase()
  return s ? items.filter((x) => `${x.name} ${x.description}`.toLowerCase().includes(s)) : items
}

/** Dịch vụ cao cấp: tên có "premium", "chuyên sâu" hoặc "vip". */
export const isPremiumService = (name: string) => /premium|chuyên sâu|vip/i.test(name)
