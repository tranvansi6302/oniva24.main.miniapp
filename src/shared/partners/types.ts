/** Phường / Xã gắn với hồ sơ đối tác (kèm cấp cha). */
export type PartnerWardDto = {
  Id?: number | null
  Name?: string | null
  FullName?: string | null
  WardPid?: number | null
  ParentWard?: { Id?: number | null; Name?: string | null; FullName?: string | null } | null
}

/** Hồ sơ đối tác (PartnerProfiles), đúng dạng backend. Nhiều field trùng nghĩa do các API khác nhau trả. */
export type PartnerProfileDto = {
  Id: number
  InformationId?: number | null
  UserId?: number | null
  PartnerStatus?: number | null
  PartnerIsAvailable?: number | null
  PartnerCode?: string | null
  SerCount?: number | null
  WardId?: number | null
  PartnerName?: string | null
  FullName?: string | null
  FirstName?: string | null
  LastName?: string | null
  Img?: string | null
  Avatar?: string | null
  Rating?: number | null
  AvgRating?: number | null
  ReviewCount?: number | null
  RatingCount?: number | null
  BookingCount?: number | null
  Distance?: number | null
  PartnerReceiveRadiusKm?: number | null
  PartnerLatitude?: number | null
  PartnerLongitude?: number | null
  Address?: string | null
  FullAddress?: string | null
  WebsiteLocalizationWard?: PartnerWardDto | null
}

/** Đối tác cho thẻ danh sách / slider. */
export type Partner = {
  id: string
  name: string
  avatar: string
  code: string
  rating: number
  reviewCount: number
  /** km; 0 khi backend không trả. */
  distance: number
  /** "Quận, Phường" hoặc địa chỉ đầy đủ. */
  location: string
  serviceCount: number
  wardId?: string
  /** Phạm vi nhận đơn (km). */
  receiveRadiusKm: number
  available: boolean
  /** Đã được duyệt (backend bỏ trống trạng thái thì coi là đã duyệt). */
  approved: boolean
}

export type PartnerCategoryQuery = {
  /** Danh mục dịch vụ gốc. */
  categoryId?: string
  /** Lọc theo Tỉnh / Thành phố. */
  provinceId?: string
  /** Lọc theo Phường / Xã. */
  wardId?: string
  /** Tên dịch vụ cần tìm. */
  search?: string
  /** Xếp theo phạm vi nhận đơn: true = xa nhất trước (mặc định). */
  descending?: boolean
}
