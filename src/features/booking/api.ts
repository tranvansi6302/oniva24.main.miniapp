import { CATALOG_PAGE, listServiceCatalogs } from '@/shared/catalog/api'
import { groupServices } from '@/features/booking/services'
import type { ServiceGroup } from '@/features/booking/types'

/** Danh mục ít đổi: giữ 5 phút như v1. */
export const SERVICE_GROUPS_STALE_MS = 5 * 60_000

/** GET /booking/BookingCatalogService — cả danh mục một trang, gom dịch vụ con theo danh mục gốc ở máy. */
export const listServiceGroups = async (signal?: AbortSignal): Promise<ServiceGroup[]> =>
  groupServices((await listServiceCatalogs({}, CATALOG_PAGE, signal)).items)

export const serviceGroupsKey = () => 'booking:service-groups'
