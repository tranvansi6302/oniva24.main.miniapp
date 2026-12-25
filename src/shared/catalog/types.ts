/** Dịch vụ trong danh mục (BookingCatalogService), đúng dạng backend. `ServicePid` = 0 là danh mục gốc. */
export type ServiceCatalogDto = {
  Id: number
  ServicePid?: number | null
  SerCode?: string | null
  SerName?: string | null
  SerDescription?: string | null
  SerContent?: string | null
  SerIcon?: string | null
  SerType?: number | null
  IsActived?: number | null
  SerCreatedDate?: number | null
}

/** Dịch vụ / danh mục dịch vụ cho UI. `parentId` rỗng = danh mục gốc. */
export type ServiceCatalog = {
  id: string
  parentId?: string
  code: string
  name: string
  description: string
  /** Nội dung HTML chi tiết (có thể rỗng). */
  content: string
  icon: string
  type?: number
  active: boolean
  createdAt?: number
}

export type ServiceCatalogQuery = {
  search?: string
  /** Chỉ lấy con của danh mục này; '0' = danh mục gốc. */
  parentId?: string
  type?: number
  onlyChildren?: boolean
}
