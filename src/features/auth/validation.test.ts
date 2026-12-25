import { describe, expect, it } from 'vitest'
import { isVnMobile, normalizeVnPhone, toVnMobile } from '@/features/auth/phone'
import type { RegisterForm } from '@/features/auth/types'
import { isValid, validateForgotPhone, validateLogin, validateOtp, validateRegister } from '@/features/auth/validation'

describe('số điện thoại', () => {
  it('chỉ giữ chữ số, đổi đầu 84 về 0', () => {
    expect(normalizeVnPhone('+84 906 174 076')).toBe('0906174076')
    expect(normalizeVnPhone('0906.174.076')).toBe('0906174076')
  })

  it('thiếu số 0 đầu (ô đã có +84) thì tự thêm', () => {
    expect(toVnMobile('906 174 076')).toBe('0906174076')
    expect(toVnMobile('')).toBe('')
  })

  it('số di động: 0 + 9 hoặc 10 chữ số', () => {
    expect(isVnMobile('0906174076')).toBe(true)
    expect(isVnMobile('090617')).toBe(false)
    expect(isVnMobile('abc')).toBe(false)
  })
})

describe('validateLogin', () => {
  it('trống cả hai ô → báo thiếu', () => {
    const e = validateLogin({ phone: '', password: '' })
    expect(e).toEqual({ phone: 'AUTH_PHONE_REQUIRED_M', password: 'AUTH_PASSWORD_REQUIRED_M' })
    expect(isValid(e)).toBe(false)
  })

  it('số điện thoại sai định dạng', () => {
    expect(validateLogin({ phone: '12345', password: 'x' }).phone).toBe('AUTH_PHONE_INVALID_M')
  })

  it('đủ và đúng thì hợp lệ (mật khẩu ngắn vẫn được)', () => {
    expect(isValid(validateLogin({ phone: '906 174 076', password: '1' }))).toBe(true)
  })
})

describe('validateRegister', () => {
  const ok: RegisterForm = {
    lastName: 'Nguyễn Văn',
    firstName: 'A',
    email: 'jane.doe@example.com',
    phone: '906 174 076',
    password: '123456',
    confirmPassword: '123456',
    otpMethod: 'email',
    agree: true,
  }

  it('đủ và đúng thì hợp lệ', () => {
    expect(isValid(validateRegister(ok))).toBe(true)
  })

  it('form trống → báo thiếu từng ô, kể cả chưa đồng ý điều khoản', () => {
    const e = validateRegister({ ...ok, lastName: ' ', firstName: '', email: '', phone: '', password: '', confirmPassword: '', agree: false })
    expect(e).toEqual({
      lastName: 'AUTH_LAST_NAME_REQUIRED_M',
      firstName: 'AUTH_FIRST_NAME_REQUIRED_M',
      email: 'AUTH_EMAIL_REQUIRED_M',
      phone: 'AUTH_PHONE_REQUIRED_M',
      password: 'AUTH_PASSWORD_REQUIRED_M',
      confirmPassword: 'AUTH_CONFIRM_PASSWORD_REQUIRED_M',
      agree: 'AUTH_AGREE_REQUIRED_M',
    })
  })

  it('email, số điện thoại sai định dạng', () => {
    expect(validateRegister({ ...ok, email: 'abc@' }).email).toBe('AUTH_EMAIL_INVALID_M')
    expect(validateRegister({ ...ok, phone: '12345' }).phone).toBe('AUTH_PHONE_INVALID_M')
  })

  it('mật khẩu tối thiểu 6 ký tự, nhập lại phải trùng', () => {
    expect(validateRegister({ ...ok, password: '12345', confirmPassword: '12345' }).password).toBe('AUTH_PASSWORD_MIN_M')
    expect(validateRegister({ ...ok, confirmPassword: '654321' }).confirmPassword).toBe('AUTH_CONFIRM_PASSWORD_MISMATCH_M')
  })

  it('chọn SMS vẫn hợp lệ', () => {
    expect(isValid(validateRegister({ ...ok, otpMethod: 'sms' }))).toBe(true)
  })
})

describe('validateForgotPhone', () => {
  it('trống → báo thiếu, sai định dạng → báo sai, thiếu số 0 đầu vẫn hợp lệ', () => {
    expect(validateForgotPhone('')).toBe('AUTH_PHONE_REQUIRED_M')
    expect(validateForgotPhone('123')).toBe('AUTH_PHONE_INVALID_M')
    expect(validateForgotPhone('906 174 076')).toBeUndefined()
  })
})

describe('validateOtp', () => {
  it('phải đủ 6 chữ số', () => {
    expect(validateOtp('')).toBe('AUTH_OTP_REQUIRED_M')
    expect(validateOtp('12345')).toBe('AUTH_OTP_INVALID_M')
    expect(validateOtp('12a456')).toBe('AUTH_OTP_INVALID_M')
    expect(validateOtp('123456')).toBeUndefined()
  })
})
