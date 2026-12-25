import { describe, expect, it } from 'vitest'
import { toUserProfile } from '@/shared/user/api'

describe('toUserProfile', () => {
  it('ghép họ tên theo thứ tự Việt, chuẩn hoá chuỗi rỗng', () => {
    expect(toUserProfile({ Id: 1, FirstName: ' An ', LastName: 'Nguyễn', Tel: null })).toMatchObject({
      id: '1',
      fullName: 'Nguyễn An',
      phone: '',
      gender: undefined,
      birthDate: undefined,
    })
  })

  it('ngày sinh: giây Unix (số / chuỗi) hoặc ISO → ms', () => {
    expect(toUserProfile({ Id: 1, DateOfBirth: 946_684_800 }).birthDate).toBe(946_684_800_000)
    expect(toUserProfile({ Id: 1, DateOfBirth: '946684800' }).birthDate).toBe(946_684_800_000)
    expect(toUserProfile({ Id: 1, DateOfBirth: '2000-01-01T00:00:00Z' }).birthDate).toBe(946_684_800_000)
  })

  it('số dư: số hoặc chuỗi số, thiếu Balance thì lấy WalletBalance', () => {
    expect(toUserProfile({ Id: 1, Balance: '125000' }).balance).toBe(125_000)
    expect(toUserProfile({ Id: 1, WalletBalance: 50_000 }).balance).toBe(50_000)
    expect(toUserProfile({ Id: 1, Balance: 'abc' }).balance).toBeUndefined()
  })

  it('địa chỉ đầy đủ: thiếu FullAddress thì dùng Address', () => {
    expect(toUserProfile({ Id: 1, Address: '12 Lê Lợi', Gender: 1 })).toMatchObject({ fullAddress: '12 Lê Lợi', gender: 1 })
  })
})
