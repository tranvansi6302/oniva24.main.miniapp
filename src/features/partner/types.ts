import type { Review } from '@/shared/partners/reviews'

import type { PartnerProfileDto } from '@/shared/partners/types'

/** Giá dịch vụ đối tác đặt (bảng giá đang áp dụng). */
export type PartnerServicePricingDto = {
  SpPricingApplyDate?: number | null
  SpUnitId?: number | null
  SpPriceTotal?: number | null
}

/** Khung giờ nhận việc của đối tác. Giờ có thể là "08:00", "08:00:00", ISO, số phút trong ngày hoặc epoch. */
export type PartnerAvailabilityRuleDto = {
  Id?: number | null
  PartnerId?: number | null
  PartnerAvailStart?: string | number | null
  PartnerAvailEnd?: string | number | null
  /** 0 = Chủ nhật … 6 = Thứ bảy (như Date.getDay). */
  PartnerAvailDay?: number | null
  DayOfWeek?: number | null
  WeekDay?: number | null
  IsActived?: number | null
  IsActive?: number | null
  Status?: number | null
}

/** Dịch vụ gắn với đối tác (WithServiceFilter / WithAllService). Nhiều field trùng nghĩa do backend trả khác nhau. */
export type PartnerServiceItemDto = {
  Id?: number | null
  ServiceId?: number | null
  PartnerId?: number | null
  SerName?: string | null
  ServiceName?: string | null
  SerIcon?: string | null
  SerImage?: string | null
  Img?: string | null
  Image?: string | null
  SerDescription?: string | null
  Price?: number | null
  MinPrice?: number | null
  FromPrice?: number | null
  BasePrice?: number | null
  Rating?: number | null
  AvgRating?: number | null
  IsActived?: number | null
  PartnerIsVerified?: number | null
  PartnerServiceStatus?: number | null
  Status?: number | null
  PartnerServiceYearsExp?: string | number | null
  PartnerServicePricing?: PartnerServicePricingDto | null
}

/** Hồ sơ đối tác kèm dịch vụ và lịch hoạt động. */
export type PartnerProfileDetailDto = PartnerProfileDto & {
  PartnerBiography?: string | null
  Biography?: string | null
  Bio?: string | null
  Description?: string | null
  ExperienceYears?: number | string | null
  PartnerServiceYearsExp?: number | string | null
  YearsExp?: number | string | null
  ServedCount?: number | null
  CompletedCount?: number | null
  WorkingHours?: string | null
  OpenTime?: string | null
  CloseTime?: string | null
  StartTime?: string | null
  EndTime?: string | null
  ServiceRadius?: number | null
  RadiusKm?: number | null
  CoverImg?: string | null
  BannerImg?: string | null
  ImgCover?: string | null
  BackgroundImg?: string | null
  Cover?: string | null
  Services?: PartnerServiceItemDto[] | null
  PartnerServices?: PartnerServiceItemDto[] | null
  ServiceList?: PartnerServiceItemDto[] | null
  PartnerAvailabilityRules?: PartnerAvailabilityRuleDto[] | null
}

/** Một dịch vụ của đối tác (thẻ dịch vụ nổi bật / dòng trong "tất cả dịch vụ"). */
export type PartnerServiceItem = {
  /** Id dòng dịch vụ của đối tác (khoá danh sách). */
  id: string
  /** Id dịch vụ trong danh mục: mở màn chi tiết dịch vụ. */
  serviceId: string
  /** Rỗng khi backend không trả: màn hiện chữ mặc định. */
  name: string
  image: string
  /** Giá từ (đồng); không có thì "Liên hệ". */
  price?: number
  rating: number
  /** Đã được duyệt (backend không trả trạng thái nào thì coi là đã duyệt). */
  approved: boolean
  /** "2 giờ · 1 nhân viên"; chưa có API, chỉ dữ liệu mẫu có. */
  meta?: string
}

/** Hồ sơ đối tác cho màn chi tiết / tất cả dịch vụ. */
export type PartnerDetail = {
  id: string
  /** Rỗng khi backend không trả: màn hiện chữ mặc định. */
  name: string
  avatar: string
  cover: string
  rating: number
  reviewCount: number
  /** km; 0 khi backend không trả. */
  distance: number
  location: string
  /** Phạm vi nhận đơn (km); 0 khi không có. */
  receiveRadiusKm: number
  biography: string
  /** Số năm kinh nghiệm (chữ số, vd. "5"); rỗng khi không có. */
  experienceYears: string
  servedCount?: number
  /** "8:00 - 17:00"; rỗng khi không có. */
  workingHours: string
  services: PartnerServiceItem[]
  /** Chưa có API đánh giá: chỉ dữ liệu mẫu có. */
  reviews?: Review[]
}

/** Sắp xếp dịch vụ của đối tác theo giá. */
export type PartnerServiceSort = 'default' | 'priceAsc' | 'priceDesc'
