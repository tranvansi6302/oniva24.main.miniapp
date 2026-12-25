import type { PartnerWardDto } from '@/shared/partners/types'

/** Địa chỉ trong sổ địa chỉ (UserAddress), đúng dạng backend. */
export type UserAddressDto = {
  Id: number
  UserId?: number | null
  AdrName?: string | null
  AdrDescription?: string | null
  AdrDetail?: string | null
  AdrLatitude?: number | null
  AdrLongitude?: number | null
  AdrDefault?: boolean | null
  WardId?: number | null
  IsActived?: boolean | null
  WebsiteLocalizationWard?: PartnerWardDto | null
}

export type UserAddress = {
  id: string
  /** Nhãn do người dùng đặt (Nhà riêng, Công ty…). */
  name: string
  /** Ghi chú thêm (toà, tầng, cổng…). */
  note: string
  /** Số nhà, tên đường. */
  detail: string
  wardId?: string
  wardName: string
  provinceId?: string
  provinceName: string
  /** "Số nhà, Phường, Tỉnh" — bỏ phần trùng / rỗng. */
  fullText: string
  latitude?: number
  longitude?: number
  isDefault: boolean
}

/** Dữ liệu form thêm / sửa địa chỉ. */
export type UserAddressInput = {
  name: string
  note: string
  detail: string
  wardId: string
  latitude?: number
  longitude?: number
  isDefault: boolean
}
