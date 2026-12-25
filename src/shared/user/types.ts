/** Tài khoản người dùng (UserAccount), đúng dạng backend. `DateOfBirth`: giây Unix (chuỗi hoặc số). */
export type UserAccountDto = {
  Id: number
  InfomationId?: number | null
  Tel?: string | null
  NumCustomer?: string | null
  FirstName?: string | null
  LastName?: string | null
  Gender?: number | null
  DateOfBirth?: string | number | null
  Img?: string | null
  IdCard?: string | null
  Email?: string | null
  Address?: string | null
  FullAddress?: string | null
  WardId?: number | null
  IsActived?: number | null
  CreatedDate?: number | null
  /** Số dư ví (đ); backend cũ trả số hoặc chuỗi số, có bản đặt tên WalletBalance. */
  Balance?: number | string | null
  WalletBalance?: number | string | null
}

/** 0 = nam, 1 = nữ, 2 = khác (theo backend). */
export type Gender = 0 | 1 | 2

export type UserProfile = {
  id: string
  firstName: string
  lastName: string
  /** "Họ Tên" theo thứ tự tiếng Việt. */
  fullName: string
  phone: string
  email: string
  avatar: string
  gender?: Gender
  /** ms; rỗng khi chưa khai báo. */
  birthDate?: number
  idCard: string
  /** Số nhà, tên đường. */
  address: string
  fullAddress: string
  wardId?: string
  customerCode: string
  /** Số dư ví (đ); rỗng khi backend không trả. */
  balance?: number
}
