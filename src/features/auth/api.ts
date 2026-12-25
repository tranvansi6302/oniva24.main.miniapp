import { callRpc } from '@/core/grpc/result'
import { accountCommandTransport } from '@/core/grpc/transport'
import { toVnMobile } from '@/features/auth/phone'
import type { LoginDto, LoginResult, RegisterForm } from '@/features/auth/types'
import type {
  ActivateAccountRequest,
  LoginRequest,
  RegisterRequest,
  ReSendOTPRequest,
  ResetPasswordRequest,
  VerifyOTPRequest,
} from '@/protos/user_auth_command'
import { UserAuthCommandClient } from '@/protos/user_auth_command.client'

const text = (v: string | null | undefined) => v?.trim() || undefined
const str = (v: string) => ({ value: v })
const client = () => new UserAuthCommandClient(accountCommandTransport())

/** Hạn token backend trả (Unix giây hoặc mili giây) → Unix giây; không hợp lệ thì bỏ. */
const toUnixSeconds = (v: number | string | null | undefined): number | undefined => {
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0) return undefined
  return Math.floor(n > 1e12 ? n / 1000 : n)
}

/** Chuẩn hoá `data` đăng nhập thành phiên: token, hạn token, người dùng (họ tên ghép khi thiếu FullName). Thiếu access token là lỗi. */
export const toLoginResult = (d: LoginDto | null): LoginResult => {
  const accessToken = text(d?.AccessToken)
  if (!d || !accessToken) throw new Error('Phản hồi đăng nhập không có token')
  return {
    accessToken,
    refreshToken: text(d.RefreshToken),
    accessTokenExpiresAt: toUnixSeconds(d.AccessTokenExpires),
    user: {
      id: String(d.Id ?? ''),
      name: text(d.FullName) ?? text([d.LastName, d.FirstName].filter(Boolean).join(' ')),
      email: text(d.Email),
      avatar: text(d.Img),
    },
  }
}

/** Số điện thoại người dùng gõ (có thể thiếu số 0 đầu, có dấu cách) → request đăng nhập; trường văn bản của proto là `StringValue` (`{ value }`). */
export const toLoginRequest = (phone: string, password: string): LoginRequest => ({
  tel: str(toVnMobile(phone)),
  password: str(password),
})

/** gRPC UserAuth.UserAuthCommand/Login — đăng nhập bằng số điện thoại + mật khẩu (API công khai, không token). */
export const loginWithPassword = async (phone: string, password: string): Promise<LoginResult> =>
  toLoginResult(await callRpc<LoginDto>(client().login(toLoginRequest(phone, password))))

/** gRPC UserAuth.UserAuthCommand/Logout — thu hồi RefreshToken, xoá cookie. */
export const logoutAccount = async (): Promise<void> => {
  await callRpc(client().logout({}))
}

export { authErrorMessage } from '@/shared/api-error'
import { authErrorMessage } from '@/shared/api-error'

/** Alias cho màn Đăng nhập. */
export const loginErrorMessage = authErrorMessage

/** Ngôn ngữ app → ngôn ngữ thư của backend (`VN` mặc định, `EN`). */
const mailLanguage = (lang: 'vi' | 'en') => (lang === 'en' ? 'EN' : 'VN')

/** Form tạo tài khoản → request gRPC Register (không gửi `Type`, server tự ghi đè theo User-Agent). */
export const toRegisterRequest = (f: RegisterForm, lang: 'vi' | 'en'): RegisterRequest => ({
  tel: str(toVnMobile(f.phone)),
  password: str(f.password),
  firstName: str(f.firstName.trim()),
  lastName: f.lastName.trim() ? str(f.lastName.trim()) : undefined,
  email: f.email.trim() ? str(f.email.trim()) : undefined,
  sendOTPMethod: str(f.otpMethod.toUpperCase()),
  mailLanguage: str(mailLanguage(lang)),
})

/** gRPC UserAuth.UserAuthCommand/Register — tạo tài khoản chưa kích hoạt, backend gửi OTP qua email. */
export const registerAccount = (f: RegisterForm, lang: 'vi' | 'en'): Promise<{ Id: number } | null> =>
  callRpc<{ Id: number }>(client().register(toRegisterRequest(f, lang)))

/** Request kích hoạt tài khoản bằng OTP sau khi đăng ký. */
export const toActivateAccountRequest = (phone: string, otp: string): ActivateAccountRequest => ({
  tel: str(toVnMobile(phone)),
  oTP: str(otp.trim()),
})

/** gRPC UserAuth.UserAuthCommand/ActivateAccount — xác nhận OTP kích hoạt tài khoản. */
export const activateAccount = async (phone: string, otp: string): Promise<void> => {
  await callRpc(client().activateAccount(toActivateAccountRequest(phone, otp)))
}

export type ResendOtpCase = 'DEFAULT' | 'ACTIVATE_ACCOUNT' | 'RESET_PASSWORD'

/** Request gửi / gửi lại mã OTP (dùng chung cho kích hoạt tài khoản & đặt lại mật khẩu). */
export const toResendOtpRequest = (phone: string, lang: 'vi' | 'en', otpCase: ResendOtpCase = 'DEFAULT', email?: string): ReSendOTPRequest => ({
  tel: str(toVnMobile(phone)),
  case: str(otpCase),
  method: str('EMAIL'),
  mailLanguage: str(mailLanguage(lang)),
  email: email?.trim() ? str(email.trim()) : undefined,
})

/** gRPC UserAuth.UserAuthCommand/ReSendOTP — gửi (hoặc gửi lại) mã OTP về email của tài khoản. */
export const resendOtp = async (phone: string, lang: 'vi' | 'en', otpCase: ResendOtpCase = 'DEFAULT', email?: string): Promise<void> => {
  await callRpc(client().reSendOTP(toResendOtpRequest(phone, lang, otpCase, email)))
}

/** Gửi mã OTP cho luồng Quên mật khẩu: ReSendOTP chỉ cần `Tel`. */
export const sendResetOtp = async (phone: string): Promise<void> => {
  await callRpc(client().reSendOTP({ tel: str(toVnMobile(phone)) }))
}

/** Request xác nhận đặt lại mật khẩu: số điện thoại + mã OTP. */
export const toResetPasswordRequest = (phone: string, otp: string, lang: 'vi' | 'en'): ResetPasswordRequest => ({
  tel: str(toVnMobile(phone)),
  oTP: str(otp.trim()),
  method: str('EMAIL'),
  mailLanguage: str(mailLanguage(lang)),
})

/** gRPC UserAuth.UserAuthCommand/ResetPassword — xác nhận OTP; backend tạo mật khẩu mới 8 ký tự gửi qua email. */
export const resetPassword = async (phone: string, otp: string, lang: 'vi' | 'en'): Promise<void> => {
  await callRpc(client().resetPassword(toResetPasswordRequest(phone, otp, lang)))
}

/** Request xác nhận OTP duyệt hồ sơ Partner. */
export const toVerifyOtpRequest = (phone: string, otp: string): VerifyOTPRequest => ({
  tel: str(toVnMobile(phone)),
  oTP: str(otp.trim()),
})

/** gRPC UserAuth.UserAuthCommand/VerifyOTP — xác nhận OTP (duyệt hồ sơ Partner). */
export const verifyOtp = async (phone: string, otp: string): Promise<void> => {
  await callRpc(client().verifyOTP(toVerifyOtpRequest(phone, otp)))
}
