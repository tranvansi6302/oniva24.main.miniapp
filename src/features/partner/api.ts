import { isHiddenService } from '@/shared/catalog/review-filter'
import { authMeta } from '@/core/auth/auth-meta'
import { callRpc } from '@/core/grpc/result'
import { accountsQueryTransport } from '@/core/grpc/transport'
import { i32 } from '@/core/grpc/wrappers'
import { PartnerProfilesQueryClient } from '@/protos/partner_profiles_query.client'
import { toPartner } from '@/shared/partners/api'
import type {
  PartnerAvailabilityRuleDto,
  PartnerDetail,
  PartnerProfileDetailDto,
  PartnerServiceItem,
  PartnerServiceItemDto,
  PartnerServiceSort,
} from '@/features/partner/types'

/** Hồ sơ đối tác ít đổi: giữ 5 phút như v1. */
export const PARTNER_DETAIL_STALE_MS = 5 * 60 * 1000
/** Số dịch vụ nổi bật hiện ở màn chi tiết. */
export const FEATURED_SERVICE_COUNT = 3

const ACTIVE = 1

const toNumber = (v: unknown): number => {
  const n = Number(v)
  return v === null || v === undefined || v === '' || !Number.isFinite(n) ? 0 : n
}

/** Số dương hoặc undefined (0 / lỗi coi như không có). */
const positive = (v: unknown): number | undefined => {
  const n = toNumber(v)
  return n > 0 ? n : undefined
}

const pick = (...values: unknown[]): string => {
  for (const v of values) if (typeof v === 'string' && v.trim()) return v.trim()
  return ''
}

/** Có ít nhất một trạng thái = 1; backend không trả trạng thái nào thì coi là đạt. */
const anyActive = (values: unknown[]): boolean => {
  const given = values.filter((v) => v !== null && v !== undefined)
  return !given.length || given.some((v) => toNumber(v) === ACTIVE)
}

export const toPartnerServiceItem = (d: PartnerServiceItemDto): PartnerServiceItem => {
  const id = toNumber(d.Id) || toNumber(d.ServiceId)
  const serviceId = toNumber(d.ServiceId) || toNumber(d.Id)
  return {
    id: String(id),
    serviceId: String(serviceId),
    name: pick(d.SerName, d.ServiceName),
    image: pick(d.SerIcon, d.SerImage, d.Img, d.Image),
    price: positive(d.PartnerServicePricing?.SpPriceTotal) ?? positive(d.FromPrice) ?? positive(d.MinPrice) ?? positive(d.BasePrice) ?? positive(d.Price),
    rating: toNumber(d.Rating ?? d.AvgRating),
    approved: anyActive([d.PartnerIsVerified, d.PartnerServiceStatus, d.Status, d.IsActived]),
  }
}

/** Giờ "H:mm" từ chuỗi giờ / ISO, số phút trong ngày hoặc epoch (giây / ms). */
export const formatAvailabilityTime = (v: unknown): string => {
  const hm = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  if (typeof v === 'string') {
    const s = v.trim()
    if (!s) return ''
    const m = /(\d{1,2}):(\d{2})(?::\d{2})?/.exec(s)
    if (m) return `${parseInt(m[1]!, 10)}:${m[2]}`
    const d = new Date(s)
    return Number.isNaN(d.getTime()) ? s : hm(d)
  }
  if (typeof v !== 'number' || !Number.isFinite(v)) return ''
  if (v >= 0 && v < 1440) return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`
  const d = new Date(v > 1e12 ? v : v * 1000)
  return Number.isNaN(d.getTime()) ? '' : hm(d)
}

/**
 * Giờ hoạt động từ lịch nhận việc: mọi ngày cùng giờ thì một khung; khác nhau thì khung của hôm nay,
 * hôm nay không có thì 2 khung đầu.
 */
export const availabilityHours = (rules: PartnerAvailabilityRuleDto[] | null | undefined, today = new Date().getDay()): string => {
  const slots = (rules ?? [])
    .filter((r) => anyActive([r.IsActived, r.IsActive, r.Status]))
    .map((r) => {
      const start = formatAvailabilityTime(r.PartnerAvailStart)
      const end = formatAvailabilityTime(r.PartnerAvailEnd)
      const day = r.PartnerAvailDay ?? r.DayOfWeek ?? r.WeekDay
      return start && end ? { range: `${start} - ${end}`, day: day ?? undefined } : null
    })
    .filter((s) => s !== null)
  if (!slots.length) return ''
  const unique = [...new Set(slots.map((s) => s.range))]
  if (unique.length === 1) return unique[0]!
  const todays = [...new Set(slots.filter((s) => s.day === today).map((s) => s.range))]
  return todays.length
    ? todays.join(', ')
    : slots
        .slice(0, 2)
        .map((s) => s.range)
        .join(', ')
}

const workingHours = (d: PartnerProfileDetailDto): string => {
  const fromRules = availabilityHours(d.PartnerAvailabilityRules)
  if (fromRules) return fromRules
  const combined = pick(d.WorkingHours)
  if (combined) return combined
  const open = pick(d.OpenTime, d.StartTime)
  const close = pick(d.CloseTime, d.EndTime)
  return open && close ? `${open} - ${close}` : ''
}

/** Năm kinh nghiệm: field của hồ sơ, không có thì lấy số lớn nhất trong các dịch vụ. */
const experienceYears = (d: PartnerProfileDetailDto, services: PartnerServiceItemDto[]): string => {
  const direct = pick(...[d.ExperienceYears, d.YearsExp, d.PartnerServiceYearsExp].map((v) => (v === null || v === undefined ? '' : String(v))))
  if (direct && direct !== '0') return direct.replace(/\s*năm\s*/i, '').trim()
  const fromServices = services.map((s) => toNumber(s.PartnerServiceYearsExp)).filter((n) => n > 0)
  return fromServices.length ? String(Math.max(...fromServices)) : ''
}

const servicesOf = (d: PartnerProfileDetailDto): PartnerServiceItemDto[] => d.PartnerServices ?? d.Services ?? d.ServiceList ?? []

export const toPartnerDetail = (d: PartnerProfileDetailDto): PartnerDetail => {
  const base = toPartner(d)
  const services = servicesOf(d)
  return {
    id: base.id,
    name: base.name,
    avatar: pick(d.Avatar, d.Img),
    cover: pick(d.CoverImg, d.BannerImg, d.ImgCover, d.BackgroundImg, d.Cover, d.Img),
    rating: base.rating,
    reviewCount: base.reviewCount,
    distance: base.distance,
    location: base.location,
    receiveRadiusKm: base.receiveRadiusKm || toNumber(d.ServiceRadius ?? d.RadiusKm),
    biography: pick(d.PartnerBiography, d.Biography, d.Bio, d.Description),
    experienceYears: experienceYears(d, services),
    servedCount: positive(d.ServedCount) ?? positive(d.BookingCount) ?? positive(d.CompletedCount) ?? positive(d.SerCount),
    workingHours: workingHours(d),
    services: services.map(toPartnerServiceItem).filter((x) => !isHiddenService(x.name)),
  }
}

/** Backend trả null khi không có đối tác: màn hiện "Không tìm thấy đối tác". */
const toDetailOrNull = (d: PartnerProfileDetailDto | null | undefined): PartnerDetail | null => (d?.Id ? toPartnerDetail(d) : null)

const client = () => new PartnerProfilesQueryClient(accountsQueryTransport())

/**
 * gRPC PartnerProfiles.PartnerProfilesQuery/GetDetailPartnerProfileWithServiceFilter
 * Màn chi tiết chỉ hiện dịch vụ đã duyệt.
 */
export const getPartnerDetail = async (id: string, serviceFilter?: string, signal?: AbortSignal): Promise<PartnerDetail | null> => {
  const detail = toDetailOrNull(
    await callRpc<PartnerProfileDetailDto | null>(
      client().getDetailPartnerProfileWithServiceFilter({ id: i32(id), serviceFilter: i32(serviceFilter) }, { meta: authMeta(), abort: signal }),
    ),
  )
  return detail && { ...detail, services: detail.services.filter((s) => s.approved) }
}

export const partnerDetailKey = (id: string) => `partner:${id}`

/** gRPC PartnerProfiles.PartnerProfilesQuery/GetDetailPartnerProfileWithAllService */
export const getPartnerAllServices = async (id: string, signal?: AbortSignal): Promise<PartnerDetail | null> =>
  toDetailOrNull(
    await callRpc<PartnerProfileDetailDto | null>(client().getDetailPartnerProfileWithAllService({ id: i32(id) }, { meta: authMeta(), abort: signal })),
  )

export const partnerAllServicesKey = (id: string) => `partner:${id}:all`

// như fold() của oniva-design; không import thư viện giao diện vào api.ts (nó đọc window lúc nạp)
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')

/** Lọc theo tên (không dấu) rồi xếp theo giá; dịch vụ "Liên hệ" luôn ở cuối, cùng giá thì theo tên. */
export const filterPartnerServices = (list: PartnerServiceItem[], search: string, sort: PartnerServiceSort): PartnerServiceItem[] => {
  const q = fold(search.trim())
  const found = q ? list.filter((s) => fold(s.name).includes(q)) : list
  if (sort === 'default') return found
  const dir = sort === 'priceAsc' ? 1 : -1
  return [...found].sort((a, b) => {
    const pa = a.price ?? Number.POSITIVE_INFINITY
    const pb = b.price ?? Number.POSITIVE_INFINITY
    if (pa === pb) return a.name.localeCompare(b.name, 'vi')
    if (pa === Number.POSITIVE_INFINITY) return 1
    if (pb === Number.POSITIVE_INFINITY) return -1
    return (pa - pb) * dir
  })
}
