import { defineMocks, mockError } from 'oniva-kit/http/mock'
import type { ChangeEmailBody, ChangePasswordBody, UpdateUserBody } from '@/features/account/types'
import type { UserAddressDto } from '@/shared/addresses/types'
import type { PartnerWardDto } from '@/shared/partners/types'
import type { UserAccountDto } from '@/shared/user/types'

/** Mã OTP mẫu (như MOCK_OTP_CODE của v1). Mật khẩu hiện tại mẫu cũng là chuỗi này. */
const MOCK_OTP = '123456'
const MOCK_USER_ID = 5

let password = MOCK_OTP

const user: UserAccountDto = {
  Id: MOCK_USER_ID,
  InfomationId: MOCK_USER_ID,
  Tel: '0906174076',
  NumCustomer: '0906174076',
  FirstName: 'Bảo',
  LastName: 'Thái',
  Gender: 0,
  DateOfBirth: '788918400',
  Img: 'https://picsum.photos/200',
  IdCard: '079095001234',
  Email: 'nguyenthaibao.haugiang@gmail.com',
  Address: '123 Đường Nguyễn Huệ',
  FullAddress: '123 Đường Nguyễn Huệ, Phường Sài Gòn, Hồ Chí Minh',
  WardId: 2001,
  IsActived: 1,
  Balance: 250000,
}

// tỉnh 1 = Hà Nội, 2 = Hồ Chí Minh, 3 = Đà Nẵng; phường 1001+ (khớp tương đối với mock danh sách phường)
const PROVINCES: Record<number, string> = { 1: 'Hà Nội', 2: 'Hồ Chí Minh', 3: 'Đà Nẵng' }
const WARDS: Record<number, { name: string; province: number }> = {
  1001: { name: 'Phường Ba Đình', province: 1 },
  1002: { name: 'Phường Hoàn Kiếm', province: 1 },
  2001: { name: 'Phường Sài Gòn', province: 2 },
  2002: { name: 'Phường Bến Thành', province: 2 },
  3001: { name: 'Phường Hải Châu', province: 3 },
}

const wardOf = (id: number | null | undefined): PartnerWardDto | null => {
  const w = id ? WARDS[id] : undefined
  if (!id || !w) return id ? { Id: id } : null
  return {
    Id: id,
    Name: w.name,
    FullName: w.name,
    WardPid: w.province,
    ParentWard: { Id: w.province, Name: PROVINCES[w.province], FullName: PROVINCES[w.province] },
  }
}

let nextId = 100
const addresses: UserAddressDto[] = []
const seeded = new Set<number>()

/** Người dùng nào mở sổ địa chỉ lần đầu cũng có sẵn vài địa chỉ mẫu (id người dùng của phiên mock không cố định). */
const seed = (userId: number) => {
  if (seeded.has(userId)) return
  seeded.add(userId)
  const add = (x: Omit<UserAddressDto, 'Id' | 'UserId' | 'IsActived' | 'WebsiteLocalizationWard'>) =>
    addresses.push({ ...x, Id: nextId++, UserId: userId, IsActived: true, WebsiteLocalizationWard: wardOf(x.WardId) })
  add({ AdrName: 'Nhà riêng', AdrDescription: 'Giao giờ hành chính', AdrDetail: '123 Đường Nguyễn Huệ', WardId: 2001, AdrDefault: true })
  add({ AdrName: 'Công ty', AdrDescription: 'Tầng 9, gọi lễ tân trước khi lên', AdrDetail: '34 Lê Duẩn', WardId: 2002, AdrDefault: false })
  add({ AdrName: 'Nhà bố mẹ', AdrDescription: '', AdrDetail: '12 Phố Hàng Bạc', WardId: 1002, AdrDefault: false })
}

type AddressBody = Omit<UserAddressDto, 'Id' | 'WebsiteLocalizationWard'> & { Id?: number }

const saveAddress = (body: AddressBody, id?: number) => {
  const userId = Number(body.UserId) || MOCK_USER_ID
  if (!body.WardId) return mockError(400, 'Vui lòng chọn Phường/Xã')
  if (body.AdrDefault) for (const a of addresses) if (a.UserId === userId) a.AdrDefault = false
  const row: UserAddressDto = { ...body, Id: id ?? nextId++, UserId: userId, IsActived: true, WebsiteLocalizationWard: wardOf(body.WardId) }
  const i = addresses.findIndex((a) => a.Id === id)
  if (i === -1) addresses.push(row)
  else addresses[i] = row
  return row
}

/** Áp các field hồ sơ có trong body (giống backend chỉ sửa field được gửi). */
const applyProfile = (b: UpdateUserBody) => {
  if (b.FirstName !== undefined) user.FirstName = b.FirstName
  if (b.LastName !== undefined) user.LastName = b.LastName
  if (b.Gender !== undefined) user.Gender = b.Gender
  if (b.DateOfBirth !== undefined) user.DateOfBirth = String(b.DateOfBirth)
  if (b.Img !== undefined) user.Img = b.Img && !b.Img.startsWith('http') ? `data:image/jpeg;base64,${b.Img}` : b.Img
  if (b.IdCard !== undefined) user.IdCard = b.IdCard
  if (b.Address !== undefined) user.Address = b.Address
  if (b.WardId !== undefined) user.WardId = b.WardId
  const w = wardOf(user.WardId)
  user.FullAddress = [user.Address, w?.Name, w?.ParentWard?.Name].filter(Boolean).join(', ')
}

export default defineMocks((m) => {
  m.get('/account/UserAccount/Me', () => ({ ...user }))

  m.put('/account/UserAccount/:id', ({ body }) => {
    const b = body as UpdateUserBody
    if (b.NewTel !== undefined) {
      // chưa kèm mã: "gửi" mã về email hiện tại
      if (!b.OTP) return null
      if (b.OTP !== MOCK_OTP) return mockError(400, 'Mã OTP không đúng hoặc đã hết hạn')
      user.Tel = b.NewTel
      user.NumCustomer = b.NewTel
      return null
    }
    applyProfile(b)
    return null
  })

  m.delete('/account/UserAccount/:id', () => null)

  m.put('/account/UserAccount/:id/Password', ({ body }) => {
    const b = body as ChangePasswordBody
    if (b.OldPassword !== password) return mockError(400, 'Mật khẩu hiện tại không đúng')
    password = b.NewPassword
    return null
  })

  m.put('/account/UserAccount/:id/Email', ({ body }) => {
    const b = body as ChangeEmailBody
    if (!b.OTP && !b.NewOTP) return null
    if (b.OTP !== MOCK_OTP || b.NewOTP !== MOCK_OTP) return mockError(400, 'Mã OTP không đúng hoặc đã hết hạn')
    user.Email = b.Email
    return null
  })

  m.get('/account/UserAddress', ({ query }) => {
    const userId = Number(query.get('userId')) || MOCK_USER_ID
    seed(userId)
    const items = addresses.filter((a) => a.UserId === userId)
    return { Items: items, PageNumber: 1, PageSize: 100, TotalItems: items.length, TotalPages: 1 }
  })

  m.post('/account/UserAddress', ({ body }) => saveAddress(body as AddressBody))

  m.put('/account/UserAddress/:id', ({ params, body }) => {
    const id = Number(params.id)
    if (!addresses.some((a) => a.Id === id)) return mockError(404, 'Không tìm thấy địa chỉ')
    return saveAddress(body as AddressBody, id)
  })

  m.delete('/account/UserAddress/:id', ({ params }) => {
    const i = addresses.findIndex((a) => a.Id === Number(params.id))
    if (i === -1) return mockError(404, 'Không tìm thấy địa chỉ')
    addresses.splice(i, 1)
    return null
  })
})
