/** Đơn vị hành chính (WebsiteLocalizationWard), đúng dạng backend. `WardPid` = 0 là Tỉnh / Thành phố. */
export type WardDto = {
  Id: number
  Name?: string | null
  NameEn?: string | null
  FullName?: string | null
  FullNameEn?: string | null
  Latitude?: number | null
  Longitude?: number | null
  WardPid?: number | null
}

/** Tỉnh / Thành phố hoặc Phường / Xã cho UI. */
export type Ward = {
  id: string
  /** Rỗng = Tỉnh / Thành phố. */
  parentId?: string
  name: string
  fullName: string
  latitude?: number
  longitude?: number
}
