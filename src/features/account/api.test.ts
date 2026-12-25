import { describe, expect, it } from 'vitest'
import { toDateInput, toEmailChangeBody, toPhoneChangeBody, toProfileBody, toProfileDraft, toUnixSeconds } from '@/features/account/api'
import type { ProfileDraft } from '@/features/account/types'
import { toUserProfile } from '@/shared/user/api'

const draft = (x: Partial<ProfileDraft> = {}): ProfileDraft => ({
  lastName: 'Nguyễn',
  firstName: 'An',
  gender: '0',
  birthDate: '1995-01-01',
  idCard: '',
  provinceId: '2',
  wardId: '2001',
  address: '12 Lê Lợi',
  ...x,
})
const keep = { src: 'https://x/a.jpg', changed: false }

describe('ngày sinh', () => {
  it('YYYY-MM-DD ↔ giây Unix theo giờ máy', () => {
    const s = toUnixSeconds('1995-01-01')
    expect(s).toBe(Math.floor(new Date(1995, 0, 1).getTime() / 1000))
    expect(toDateInput(s * 1000)).toBe('1995-01-01')
  })

  it('chưa có ngày sinh → chuỗi rỗng', () => {
    expect(toDateInput(undefined)).toBe('')
    expect(toDateInput(Number.NaN)).toBe('')
  })
})

describe('toProfileDraft', () => {
  it('điền form từ hồ sơ; giới tính khác nam / nữ → rỗng, chưa có phường thì bỏ tỉnh', () => {
    const u = toUserProfile({ Id: 1, FirstName: 'An', LastName: 'Nguyễn', Gender: 2, Address: '12 Lê Lợi' })
    expect(toProfileDraft(u, '2')).toEqual({
      lastName: 'Nguyễn',
      firstName: 'An',
      gender: '',
      birthDate: '',
      idCard: '',
      provinceId: '',
      wardId: '',
      address: '12 Lê Lợi',
    })
  })

  it('giữ tỉnh khi hồ sơ có phường', () => {
    const u = toUserProfile({ Id: 1, WardId: 2001, Gender: 1 })
    expect(toProfileDraft(u, '2')).toMatchObject({ provinceId: '2', wardId: '2001', gender: '1' })
  })
})

describe('toProfileBody', () => {
  it('không đổi gì → null', () => {
    expect(toProfileBody('5', draft({ firstName: ' An ' }), draft(), keep)).toBeNull()
  })

  it('chỉ gửi field có đổi, đúng kiểu backend', () => {
    expect(toProfileBody('5', draft({ firstName: 'Bình ', gender: '1', birthDate: '2000-02-03', wardId: '1001' }), draft(), keep)).toEqual({
      Id: 5,
      FirstName: 'Bình',
      Gender: 1,
      DateOfBirth: toUnixSeconds('2000-02-03'),
      WardId: 1001,
    })
  })

  it('đổi tỉnh mà chưa chọn phường thì không gửi WardId', () => {
    expect(toProfileBody('5', draft({ provinceId: '1', wardId: '' }), draft(), keep)).toBeNull()
  })

  it('ảnh mới: bỏ tiền tố data URL; xoá ảnh: Img rỗng', () => {
    expect(toProfileBody('5', draft(), draft(), { src: 'data:image/jpeg;base64,QUJD', changed: true })).toEqual({ Id: 5, Img: 'QUJD' })
    expect(toProfileBody('5', draft(), draft(), { src: '', changed: true })).toEqual({ Id: 5, Img: '' })
  })
})

describe('đổi email / số điện thoại', () => {
  it('xin mã: chỉ Id + giá trị mới', () => {
    expect(toEmailChangeBody('5', ' a@b.vn ')).toEqual({ Id: 5, Email: 'a@b.vn' })
    expect(toPhoneChangeBody('5', '+84 912 345 678')).toEqual({ Id: 5, NewTel: '0912345678' })
  })

  it('xác nhận: kèm mã', () => {
    expect(toEmailChangeBody('5', 'a@b.vn', '111111', '222222')).toEqual({ Id: 5, Email: 'a@b.vn', OTP: '111111', NewOTP: '222222' })
    expect(toPhoneChangeBody('5', '0912345678', '123456')).toEqual({ Id: 5, NewTel: '0912345678', OTP: '123456' })
  })
})
