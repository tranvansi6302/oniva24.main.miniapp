import { HttpError } from 'oniva-kit/http/http-error'
import { describe, expect, it } from 'vitest'
import {
  authErrorMessage,
  loginErrorMessage,
  toActivateAccountRequest,
  toLoginRequest,
  toLoginResult,
  toRegisterRequest,
  toResendOtpRequest,
  toResetPasswordRequest,
} from '@/features/auth/api'
import type { RegisterForm } from '@/features/auth/types'

describe('toLoginResult', () => {
  it('dữ liệu PascalCase của backend: token, hạn token (giây), người dùng', () => {
    expect(
      toLoginResult({
        AccessToken: ' a ',
        RefreshToken: 'r',
        AccessTokenExpires: 1_900_000_000,
        Id: 5,
        FullName: 'Thái Bảo',
        Email: 'a@b.c',
        Img: 'https://x/a.jpg',
      }),
    ).toEqual({
      accessToken: 'a',
      refreshToken: 'r',
      accessTokenExpiresAt: 1_900_000_000,
      user: { id: '5', name: 'Thái Bảo', email: 'a@b.c', avatar: 'https://x/a.jpg' },
    })
  })

  it('thiếu FullName thì ghép họ + tên; hạn token mili giây đổi về giây', () => {
    const r = toLoginResult({ AccessToken: 'a', Id: 5, LastName: 'Thái', FirstName: 'Bảo', AccessTokenExpires: '1900000000000' })
    expect(r.user.name).toBe('Thái Bảo')
    expect(r.accessTokenExpiresAt).toBe(1_900_000_000)
  })

  it('thiếu field → rỗng; không có token (hoặc không có data) thì báo lỗi', () => {
    expect(toLoginResult({ AccessToken: 'a', RefreshToken: null })).toEqual({
      accessToken: 'a',
      refreshToken: undefined,
      accessTokenExpiresAt: undefined,
      user: { id: '', name: undefined, email: undefined, avatar: undefined },
    })
    expect(() => toLoginResult({ RefreshToken: 'r' })).toThrow()
    expect(() => toLoginResult(null)).toThrow()
  })
})

describe('toLoginRequest', () => {
  it('chuẩn hoá số điện thoại về dạng 0xxxxxxxxx, bọc StringValue của proto', () => {
    expect(toLoginRequest('906 174 076', 'pw')).toEqual({ tel: { value: '0906174076' }, password: { value: 'pw' } })
  })
})

describe('authErrorMessage / loginErrorMessage', () => {
  const business = (code: string) => new HttpError({ kind: 'business', message: 'raw', code })

  it('mã lỗi đã biết → câu theo ngôn ngữ app (không phải mã thô)', () => {
    expect(loginErrorMessage(business('ERR_USER_ACCOUNT_INVALID_CREDENTIALS'))).not.toMatch(/ERR_|^raw$/)
    expect(loginErrorMessage(business('err_user_account_tel_not_found'))).not.toMatch(/ERR_|^raw$/)
    expect(authErrorMessage(business('ERR_USER_ACCOUNT_TEL_EXISTED'))).not.toMatch(/ERR_|^raw$/)
    expect(authErrorMessage(business('ERR_USER_ACCOUNT_INVALID_OTP'))).not.toMatch(/ERR_|^raw$/)
  })

  it('backend chỉ trả câu tiếng Anh "already exist" → báo đã tồn tại bằng tiếng Việt', () => {
    const eng = (message: string) => new HttpError({ kind: 'business', message })
    expect(authErrorMessage(eng('UserAccount with this email already exist'))).toBe('Email đã được sử dụng')
    expect(authErrorMessage(eng('UserAccount with this telephone already exist'))).toBe('Số điện thoại đã được đăng ký')
  })

  it('mã lạ → giữ câu của backend; lỗi thường → message của lỗi', () => {
    expect(authErrorMessage(business('ERR_SOMETHING_ELSE'))).toBe('raw')
    expect(authErrorMessage(new Error('boom'))).toBe('boom')
  })
})

describe('toRegisterRequest', () => {
  const form: RegisterForm = {
    lastName: ' Nguyễn Văn ',
    firstName: ' A ',
    email: ' jane.doe@example.com ',
    phone: '906 174 076',
    password: '123456',
    confirmPassword: '123456',
    otpMethod: 'email',
    agree: true,
  }

  it('đúng field RegisterRequest của gRPC (không gửi Type, viết hoa SendOTPMethod)', () => {
    expect(toRegisterRequest(form, 'vi')).toEqual({
      tel: { value: '0906174076' },
      password: { value: '123456' },
      firstName: { value: 'A' },
      lastName: { value: 'Nguyễn Văn' },
      email: { value: 'jane.doe@example.com' },
      sendOTPMethod: { value: 'EMAIL' },
      mailLanguage: { value: 'VN' },
    })
  })

  it('ngôn ngữ thư theo ngôn ngữ app', () => {
    expect(toRegisterRequest(form, 'en').mailLanguage).toEqual({ value: 'EN' })
  })
})

describe('OTP & đặt lại mật khẩu', () => {
  it('kích hoạt tài khoản: số 0xxxxxxxxx + OTP đã cắt khoảng trắng', () => {
    expect(toActivateAccountRequest('906 174 076', ' 123456 ')).toEqual({ tel: { value: '0906174076' }, oTP: { value: '123456' } })
  })

  it('gửi OTP: số 0xxxxxxxxx, Case RESET_PASSWORD, Method EMAIL', () => {
    expect(toResendOtpRequest('906 174 076', 'vi', 'RESET_PASSWORD')).toEqual({
      tel: { value: '0906174076' },
      case: { value: 'RESET_PASSWORD' },
      method: { value: 'EMAIL' },
      mailLanguage: { value: 'VN' },
      email: undefined,
    })
    expect(toResendOtpRequest('0906174076', 'en', 'ACTIVATE_ACCOUNT').mailLanguage).toEqual({ value: 'EN' })
  })

  it('xác nhận đặt lại mật khẩu: số điện thoại + OTP + Method EMAIL', () => {
    expect(toResetPasswordRequest('906174076', ' 123456 ', 'vi')).toEqual({
      tel: { value: '0906174076' },
      oTP: { value: '123456' },
      method: { value: 'EMAIL' },
      mailLanguage: { value: 'VN' },
    })
  })
})
