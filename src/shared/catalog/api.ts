import type { PageParams, Paged } from 'oniva-kit/http/types'
import { callRpc } from '@/core/grpc/result'
import { bookingsQueryTransport } from '@/core/grpc/transport'
import { bool, i32, paging, strTrim } from '@/core/grpc/wrappers'
import { fromPagedDto, type PagedDto } from '@/core/http/backend-paged'
import { BookingCatalogServiceQueryClient } from '@/protos/booking_catalog_service_query.client'
import { CATEGORY_ICONS } from '@/shared/catalog/icons'
import { withoutMedical } from '@/shared/catalog/review-filter'
import { filterSampleCatalog, SAMPLE_CATALOG } from '@/shared/catalog/sample'
import type { ServiceCatalog, ServiceCatalogDto, ServiceCatalogQuery } from '@/shared/catalog/types'

/** Cả danh mục chỉ vài chục dịch vụ: tải một trang lớn rồi lọc ở máy. */
export const CATALOG_PAGE: PageParams = { page: 1, pageSize: 100 }

const client = () => new BookingCatalogServiceQueryClient(bookingsQueryTransport())

export const toServiceCatalog = (d: ServiceCatalogDto): ServiceCatalog => ({
  id: String(d.Id),
  parentId: d.ServicePid ? String(d.ServicePid) : undefined,
  code: d.SerCode?.trim() ?? '',
  name: d.SerName?.trim() ?? '',
  description: d.SerDescription?.trim() ?? '',
  content: d.SerContent?.trim() ?? '',
  // danh mục gốc dùng icon của app, còn lại theo server
  icon: CATEGORY_ICONS[d.SerCode?.trim() ?? ''] ?? d.SerIcon?.trim() ?? '',
  type: d.SerType ?? undefined,
  // backend bỏ trống = đang hoạt động; chỉ 0 là tắt
  active: d.IsActived !== 0,
  createdAt: d.SerCreatedDate ?? undefined,
})

const fetchServiceCatalogs = async (q: ServiceCatalogQuery = {}, params: PageParams = CATALOG_PAGE, signal?: AbortSignal): Promise<Paged<ServiceCatalog>> => {
  const page = await fromPagedDto(
    await callRpc<PagedDto<ServiceCatalogDto>>(
      client().getAllBookingCatalogServices(
        {
          pagingOption: paging(params),
          servPid: i32(q.parentId),
          isOnlyChildren: bool(q.onlyChildren),
          search: strTrim(q.search),
          serType: i32(q.type),
        },
        { abort: signal },
      ),
    ),
    params,
    toServiceCatalog,
  )
  // tạm ẩn dịch vụ y tế khi gửi kiểm duyệt (xem review-filter.ts)
  return { ...page, items: withoutMedical(page.items) }
}

/** gRPC BookingCatalogService.BookingCatalogServiceQuery/GetAllBookingCatalogServices; server lỗi thì dùng danh mục dự phòng. */
export const listServiceCatalogs = async (
  q: ServiceCatalogQuery = {},
  params: PageParams = CATALOG_PAGE,
  signal?: AbortSignal,
): Promise<Paged<ServiceCatalog>> => {
  try {
    return await fetchServiceCatalogs(q, params, signal)
  } catch (e) {
    if (signal?.aborted) throw e
    const items = filterSampleCatalog(q)
    return { items, page: 1, pageSize: params.pageSize, total: items.length, hasMore: false }
  }
}

/** Danh mục gốc đang hoạt động, xếp theo tên. */
export const listServiceCategories = async (signal?: AbortSignal): Promise<ServiceCatalog[]> =>
  (await listServiceCatalogs({ parentId: '0' }, CATALOG_PAGE, signal)).items
    .filter((x) => !x.parentId && x.active)
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'))

export const serviceCategoriesKey = () => 'catalog:categories'

/** gRPC BookingCatalogService.BookingCatalogServiceQuery/GetDetailBookingCatalogService */
export const getServiceCatalog = async (id: string, signal?: AbortSignal): Promise<ServiceCatalog> => {
  const sample = SAMPLE_CATALOG.find((x) => x.id === id)
  if (sample) return sample
  return toServiceCatalog(await callRpc<ServiceCatalogDto>(client().getDetailBookingCatalogService({ id: i32(id) }, { abort: signal })))
}

export const serviceCatalogKey = (id: string) => `catalog:${id}`
