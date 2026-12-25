import { describe, expect, it } from 'vitest'
import { isVnMobile, maskEmail, normalizeVnPhone } from '@/features/account/contact'
import { isValid, validateNewEmail, validateNewPhone, validateOtp, validatePassword, validateProfile } from '@/features/account/validation'
import type { ProfileDraft } from '@/features/account/types'

const profile = (x: Partial<ProfileDraft> = {}): ProfileDraft => ({
  lastName: '',
  firstName: '',
  gender: '',
  birthDate: '',
  idCard: '',
  provinceId: '',
  wardId: '',
  address: '',
  ...x,
})
const NOW = new Date(2026, 5, 15)

describe('validateProfile', () => {
  it('bỏ trống thì hợp lệ', () => {
    expect(isValid(validateProfile(profile(), NOW))).toBe(true)
  })

  it('năm sinh ngoài 1900..năm nay, hoặc ngày sinh sau hôm nay', () => {
    expect(validateProfile(profile({ birthDate: '1899-12-31' }), NOW).birthDate).toBe('ACCOUNT_BIRTH_DATE_INVALID_M')
    expect(validateProfile(profile({ birthDate: '2027-01-01' }), NOW).birthDate).toBe('ACCOUNT_BIRTH_DATE_INVALID_M')
    expect(validateProfile(profile({ birthDate: '2026-07-01' }), NOW).birthDate).toBe('ACCOUNT_BIRTH_DATE_FUTURE_M')
    expect(validateProfile(profile({ birthDate: '1995-01-01' }), NOW).birthDate).toBeUndefined()
  })

  it('CCCD phải đủ 12 chữ số', () => {
    expect(validateProfile(profile({ idCard: '12345' }), NOW).idCard).toBe('ACCOUNT_ID_CARD_INVALID_M')
    expect(validateProfile(profile({ idCard: '079095001234' }), NOW).idCard).toBeUndefined()
  })
})

describe('validatePassword', () => {
  it('bắt buộc đủ ba ô', () => {
    expect(validatePassword({ oldPassword: '', newPassword: '', confirmPassword: '' })).toEqual({
      oldPassword: 'ACCOUNT_OLD_PASSWORD_REQUIRED_M',
      newPassword: 'ACCOUNT_NEW_PASSWORD_REQUIRED_M',
      confirmPassword: 'ACCOUNT_CONFIRM_PASSWORD_REQUIRED_M',
    })
  })

  it('mật khẩu mới ≥ 6 ký tự, xác nhận phải khớp', () => {
    const e = validatePassword({ oldPassword: 'x', newPassword: '12345', confirmPassword: '123456' })
    expect(e.newPassword).toBe('ACCOUNT_NEW_PASSWORD_MIN_M')
    expect(e.confirmPassword).toBe('ACCOUNT_CONFIRM_PASSWORD_MISMATCH_M')
    expect(isValid(validatePassword({ oldPassword: 'x', newPassword: '123456', confirmPassword: '123456' }))).toBe(true)
  })
})

describe('validateNewEmail', () => {
  it('bắt buộc, đúng định dạng, khác email hiện tại', () => {
    expect(validateNewEmail(' ', 'a@b.vn')).toBe('ACCOUNT_NEW_EMAIL_REQUIRED_M')
    expect(validateNewEmail('abc@', 'a@b.vn')).toBe('ACCOUNT_EMAIL_INVALID_M')
    expect(validateNewEmail('A@B.vn ', 'a@b.vn')).toBe('ACCOUNT_NEW_EMAIL_SAME_M')
    expect(validateNewEmail('c@d.com', 'a@b.vn')).toBeUndefined()
  })
})

describe('validateNewPhone', () => {
  it('bắt buộc, số di động Việt Nam, khác số hiện tại', () => {
    expect(validateNewPhone('', '0906174076')).toBe('ACCOUNT_NEW_PHONE_REQUIRED_M')
    expect(validateNewPhone('12345', '0906174076')).toBe('ACCOUNT_NEW_PHONE_INVALID_M')
    expect(validateNewPhone('+84 906 174 076', '0906174076')).toBe('ACCOUNT_NEW_PHONE_SAME_M')
    expect(validateNewPhone('0912345678', '0906174076')).toBeUndefined()
  })
})

describe('validateOtp', () => {
  it('đúng 6 chữ số', () => {
    expect(validateOtp('')).toBe('ACCOUNT_OTP_REQUIRED_M')
    expect(validateOtp('12a456')).toBe('ACCOUNT_OTP_INVALID_M')
    expect(validateOtp('123456')).toBeUndefined()
  })
})

describe('contact', () => {
  it('chuẩn hoá số điện thoại', () => {
    expect(normalizeVnPhone('+84 912-345-678')).toBe('0912345678')
    expect(normalizeVnPhone('0912 345 678')).toBe('0912345678')
    expect(isVnMobile('0912345678')).toBe(true)
    expect(isVnMobile('912345678')).toBe(false)
  })

  it('che email như v1', () => {
    expect(maskEmail('nguyenvana@gmail.com')).toBe('nguyenva**na@gmail.com')
    expect(maskEmail('ab@x.vn')).toBe('a**@x.vn')
    expect(maskEmail('khong-phai-email')).toBe('khong-phai-email')
  })
})
