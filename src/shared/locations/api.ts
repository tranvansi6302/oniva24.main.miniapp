import { callRpc } from '@/core/grpc/result'
import { commonsQueryTransport } from '@/core/grpc/transport'
import { i32, paging, strTrim } from '@/core/grpc/wrappers'
import { itemsOf, type PagedDto } from '@/core/http/backend-paged'
import { WebsiteLocalizationWardQueryClient } from '@/protos/website_localization_ward_query.client'
import type { Ward, WardDto } from '@/shared/locations/types'

/** Địa giới gần như không đổi: giữ bản đã tải cả buổi, không tải lại mỗi lần mở màn. */
export const WARD_STALE_MS = 24 * 60 * 60 * 1000

const client = () => new WebsiteLocalizationWardQueryClient(commonsQueryTransport())

export const toWard = (d: WardDto): Ward => ({
  id: String(d.Id),
  parentId: d.WardPid ? String(d.WardPid) : undefined,
  name: d.Name?.trim() ?? '',
  fullName: d.FullName?.trim() || d.Name?.trim() || '',
  latitude: d.Latitude ?? undefined,
  longitude: d.Longitude ?? undefined,
})

/** gRPC WebsiteLocalizationWard.WebsiteLocalizationWardQuery/GetAllWebsiteLocalizationWards — con trực tiếp của `parentId` ('0' = Tỉnh / Thành phố). */
export const listWards = async (parentId: string, search?: string, signal?: AbortSignal): Promise<Ward[]> =>
  itemsOf(
    await callRpc<PagedDto<WardDto>>(
      client().getAllWebsiteLocalizationWards(
        {
          pagingOption: paging({ page: 1, pageSize: 500 }),
          orderBy: [],
          wardPid: i32(parentId),
          search: strTrim(search),
        },
        { abort: signal },
      ),
    ),
  ).map(toWard)

export const wardsKey = (parentId: string) => `wards:${parentId}`

/** Danh sách Tỉnh / Thành phố. */
export const listProvinces = (signal?: AbortSignal) => listWards('0', undefined, signal)

export const provincesKey = () => wardsKey('0')

/** gRPC WebsiteLocalizationWard.WebsiteLocalizationWardQuery/GetDetailWebsiteLocalizationWard */
export const getWard = async (id: string, signal?: AbortSignal): Promise<Ward> =>
  toWard(await callRpc<WardDto>(client().getDetailWebsiteLocalizationWard({ id: i32(id) }, { abort: signal })))
