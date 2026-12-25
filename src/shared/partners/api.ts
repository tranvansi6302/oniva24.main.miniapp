import type { PageParams, Paged } from 'oniva-kit/http/types'
import { authMeta } from '@/core/auth/auth-meta'
import { callRpc } from '@/core/grpc/result'
import { accountsQueryTransport } from '@/core/grpc/transport'
import { bool, i32, paging, strTrim } from '@/core/grpc/wrappers'
import { fromPagedDto, itemsOf, type PagedDto } from '@/core/http/backend-paged'
import { PartnerProfilesQueryClient } from '@/protos/partner_profiles_query.client'
import type { Partner, PartnerCategoryQuery, PartnerProfileDto } from '@/shared/partners/types'

const APPROVED_STATUS = 1
export const PARTNER_PAGE_SIZE = 50
export const TOP_PARTNER_COUNT = 8

const client = () => new PartnerProfilesQueryClient(accountsQueryTransport())

const toNumber = (v: unknown): number => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

const text = (v: string | null | undefined) => v?.trim() ?? ''

/** Tên hiển thị: tên đối tác → họ tên → ghép họ + tên. */
export const partnerName = (d: Pick<PartnerProfileDto, 'PartnerName' | 'FullName' | 'FirstName' | 'LastName'>): string =>
  text(d.PartnerName) || text(d.FullName) || [text(d.FirstName), text(d.LastName)].filter(Boolean).join(' ')

/** "Quận, Phường" theo địa giới; thiếu thì dùng địa chỉ chữ. */
export const partnerLocation = (d: Pick<PartnerProfileDto, 'WebsiteLocalizationWard' | 'FullAddress' | 'Address'>): string => {
  const ward = d.WebsiteLocalizationWard
  const parts = [text(ward?.ParentWard?.FullName) || text(ward?.ParentWard?.Name), text(ward?.FullName) || text(ward?.Name)].filter(Boolean)
  return parts.length ? parts.join(', ') : text(d.FullAddress) || text(d.Address)
}

export const toPartner = (d: PartnerProfileDto): Partner => ({
  id: String(d.Id),
  name: partnerName(d),
  avatar: text(d.Img) || text(d.Avatar),
  code: text(d.PartnerCode),
  rating: toNumber(d.Rating ?? d.AvgRating),
  reviewCount: toNumber(d.ReviewCount ?? d.RatingCount ?? d.BookingCount),
  distance: toNumber(d.Distance),
  location: partnerLocation(d),
  serviceCount: toNumber(d.SerCount),
  wardId: d.WardId ? String(d.WardId) : undefined,
  receiveRadiusKm: toNumber(d.PartnerReceiveRadiusKm),
  available: d.PartnerIsAvailable !== 0,
  approved: d.PartnerStatus === null || d.PartnerStatus === undefined || d.PartnerStatus === APPROVED_STATUS,
})

/**
 * gRPC PartnerProfiles.PartnerProfilesQuery/GetAllPartnerProfilesByServiceCategory
 * Chỉ trả đối tác đã duyệt.
 */
export const listPartnersByCategory = async (
  q: PartnerCategoryQuery,
  params: PageParams = { page: 1, pageSize: PARTNER_PAGE_SIZE },
  signal?: AbortSignal,
): Promise<Paged<Partner>> => {
  const raw = await callRpc<PagedDto<PartnerProfileDto>>(
    client().getAllPartnerProfilesByServiceCategory(
      {
        pagingOption: paging(params),
        servicePid: i32(q.categoryId),
        wardPid: i32(q.provinceId),
        wardId: i32(q.wardId),
        serName: strTrim(q.search),
        isDescending: bool(q.descending ?? true),
      },
      { meta: authMeta(), abort: signal },
    ),
  )
  const page = fromPagedDto(raw, params, toPartner)
  const filtered = { ...page, items: page.items.filter((x) => x.approved) }
  if (import.meta.env.DEV) {
    console.log('[Partners] GetAllPartnerProfilesByServiceCategory:', { query: q, params, raw, filtered })
  }
  return filtered
}

export const partnersByCategoryKey = (q: PartnerCategoryQuery) =>
  `partners:${q.categoryId ?? ''}:${q.provinceId ?? ''}:${q.wardId ?? ''}:${q.search?.trim() ?? ''}:${q.descending ?? true}`

/** gRPC PartnerProfiles.PartnerProfilesQuery/GetTopNPartnerProfiles */
export const listTopPartners = async (count = TOP_PARTNER_COUNT, signal?: AbortSignal): Promise<Partner[]> =>
  itemsOf(
    await callRpc<PagedDto<PartnerProfileDto> | PartnerProfileDto[]>(
      client().getTopNPartnerProfiles({ topN: i32(count) }, { meta: authMeta(), abort: signal }),
    ),
  ).map(toPartner)

export const topPartnersKey = () => 'partners:top'
