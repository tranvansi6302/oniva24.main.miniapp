/** Form màn Đăng nhập: số điện thoại người dùng gõ (chưa có mã quốc gia) + mật khẩu. */
export type LoginForm = { phone: string; password: string }

/** Lỗi từng ô: key i18n của câu lỗi (màn gọi t()). */
export type LoginErrors = Partial<Record<keyof LoginForm, string>>

/**
 * `data` (JSON, key PascalCase) mà gRPC `UserAuth.UserAuthCommand/Login` trả khi thành công. Mọi field đều có thể thiếu / null.
 * `AccessTokenExpires`: mốc hết hạn token, Unix giây hoặc mili giây tuỳ backend.
 */
export type LoginDto = {
  Id?: number | string | null
  Tel?: string | null
  FirstName?: string | null
  LastName?: string | null
  FullName?: string | null
  Img?: string | null
  Email?: string | null
  Gender?: number | null
  AccessToken?: string | null
  AccessTokenExpires?: number | string | null
  RefreshToken?: string | null
}

/** Phiên vừa đăng nhập, đúng dạng `saveSession` nhận: token (+ hạn, Unix giây) + `user` (id, tên, email, ảnh). */
export type LoginResult = {
  accessToken: string
  refreshToken?: string
  accessTokenExpiresAt?: number
  user: { id: string; name?: string; email?: string; avatar?: string }
}

/** Quốc gia của ô chọn mã vùng điện thoại. */
export type Country = { id: string; dial: string; nameKey: string; flag: string }

/** Cách nhận mã OTP kích hoạt tài khoản. */
export type OtpMethod = 'email' | 'sms'

/** Form màn Tạo tài khoản: họ, tên, email, số điện thoại (chưa có mã quốc gia), mật khẩu + nhập lại, cách nhận OTP, đồng ý điều khoản. */
export type RegisterForm = {
  lastName: string
  firstName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  otpMethod: OtpMethod
  agree: boolean
}

/** Lỗi từng ô của form Tạo tài khoản: key i18n của câu lỗi (màn gọi t()). `otpMethod` luôn có giá trị nên không có lỗi. */
export type RegisterErrors = Partial<Record<Exclude<keyof RegisterForm, 'otpMethod'>, string>>

/**
 * Body POST /auth/register (giả định, chưa có tài liệu API): dùng các field của RegisterRequest ở v1.
 * `Type: false` = tài khoản khách; `SendOTPMethod` v1 ghi hiện chỉ hỗ trợ EMAIL, SMS để dành sau; `MailLanguage`: VN (mặc định) hoặc EN.
 */
export type RegisterBody = {
  Tel: string
  Password: string
  Type: false
  FirstName: string
  LastName: string
  Email: string
  SendOTPMethod: OtpMethod
  MailLanguage: 'VN' | 'EN'
}

/**
 * Body POST /auth/resend-otp (giả định, chưa có tài liệu API): dùng các field của ReSendOTPRequest ở v1.
 * `Case: 'RESET_PASSWORD'` để backend chọn đúng nội dung thư; `Method` hiện chỉ hỗ trợ email.
 */
export type SendOtpBody = { Tel: string; Case: 'RESET_PASSWORD'; Method: OtpMethod; MailLanguage: 'VN' | 'EN' }

/** Body POST /auth/reset-password (giả định): dùng các field của ResetPasswordRequest ở v1. Xác nhận xong, mật khẩu mới được gửi qua email. */
export type ResetPasswordBody = { Tel: string; OTP: string; Method: OtpMethod; MailLanguage: 'VN' | 'EN' }
