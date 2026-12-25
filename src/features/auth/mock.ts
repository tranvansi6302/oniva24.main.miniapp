import { defineMocks } from 'oniva-kit/http/mock'
import type { CommonResultLike } from '@/core/grpc/result'
import type { LoginDto } from '@/features/auth/types'

/** Tài khoản mẫu (khớp hồ sơ mẫu của features/account/mock.ts): số điện thoại + mật khẩu. */
const MOCK_TEL = '0906174076'
const MOCK_EMAIL = 'nguyenthaibao.haugiang@gmail.com'
const MOCK_PASSWORD = '123456'
/** Mã OTP đúng trong chế độ mock. */
const MOCK_OTP = '123456'

/** CommonResult thành công của gRPC (`data` là chuỗi JSON; RPC không trả data thì bỏ trống). */
const ok = (data?: unknown): CommonResultLike => ({
  statusCode: 200,
  isSuccess: true,
  data: data === undefined ? '' : JSON.stringify(data),
})
/** CommonResult thất bại: lỗi nghiệp vụ nằm ở messageCode, không phải mã lỗi gRPC. */
const fail = (statusCode: number, messageCode: string): CommonResultLike => ({
  statusCode,
  isSuccess: false,
  messageCode,
  error: { details: [messageCode] },
})

export default defineMocks((m) => {
  // gRPC: client sinh từ src/protos gọi POST /<Package.Service>/<Method> (core/grpc/mock-transport.ts)
  // Body là JSON proto3 của request (StringValue serialize thành chuỗi phẳng, key theo proto: Tel, Password, OTP…)

  m.post('/UserAuth.UserAuthCommand/Login', ({ body }) => {
    const b = body as { Tel?: string; Password?: string }
    if (b.Tel !== MOCK_TEL) return fail(404, 'ERR_USER_ACCOUNT_TEL_NOT_FOUND')
    if (b.Password !== MOCK_PASSWORD) return fail(401, 'ERR_USER_ACCOUNT_INVALID_CREDENTIALS')
    return ok({
      Id: 5,
      Tel: MOCK_TEL,
      FirstName: 'Bảo',
      LastName: 'Thái',
      FullName: 'Thái Bảo',
      Img: 'https://picsum.photos/200',
      Email: MOCK_EMAIL,
      AccessToken: 'mock-access-token',
      AccessTokenExpires: Math.floor(Date.now() / 1000) + 3600,
      RefreshToken: 'mock-refresh-token',
    } satisfies LoginDto)
  })

  m.post('/UserAuth.UserAuthCommand/Logout', () => ok())

  m.post('/UserAuth.UserAuthCommand/Register', ({ body }) => {
    const b = body as { Tel?: string; Email?: string }
    if (b.Tel === MOCK_TEL) return fail(400, 'ERR_USER_ACCOUNT_TEL_EXISTED')
    if (b.Email && b.Email.toLowerCase() === MOCK_EMAIL) return fail(400, 'ERR_USER_ACCOUNT_EMAIL_EXISTED')
    return ok({ Id: 12 })
  })

  m.post('/UserAuth.UserAuthCommand/ActivateAccount', ({ body }) => {
    const b = body as { Tel?: string; OTP?: string }
    if (!b.Tel) return fail(404, 'ERR_USER_ACCOUNT_TEL_NOT_FOUND')
    if (b.OTP !== MOCK_OTP) return fail(400, 'ERR_USER_ACCOUNT_INVALID_OTP')
    return ok()
  })

  m.post('/UserAuth.UserAuthCommand/ReSendOTP', ({ body }) => {
    const b = body as { Tel?: string }
    if (b.Tel !== MOCK_TEL) return fail(404, 'ERR_USER_ACCOUNT_TEL_NOT_FOUND')
    return ok()
  })

  m.post('/UserAuth.UserAuthCommand/ResetPassword', ({ body }) => {
    const b = body as { Tel?: string; OTP?: string }
    if (b.Tel !== MOCK_TEL) return fail(404, 'ERR_USER_ACCOUNT_TEL_NOT_FOUND')
    if (b.OTP !== MOCK_OTP) return fail(400, 'ERR_USER_ACCOUNT_INVALID_OTP')
    return ok()
  })

  m.post('/UserAuth.UserAuthCommand/VerifyOTP', ({ body }) => {
    const b = body as { Tel?: string; OTP?: string }
    if (!b.Tel) return fail(404, 'ERR_USER_ACCOUNT_TEL_NOT_FOUND')
    if (b.OTP !== MOCK_OTP) return fail(400, 'ERR_USER_ACCOUNT_INVALID_OTP')
    return ok()
  })
})
