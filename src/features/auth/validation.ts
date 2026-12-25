import { OTP_LENGTH } from '@/features/auth/constants'
import { isVnMobile, toVnMobile } from '@/features/auth/phone'
import type { LoginErrors, LoginForm, RegisterErrors, RegisterForm } from '@/features/auth/types'

/** Không còn lỗi nào. */
export const isValid = (errors: Record<string, string | undefined>) => Object.values(errors).every((x) => !x)

/**
 * Đăng nhập: số điện thoại bắt buộc + đúng số di động Việt Nam; mật khẩu chỉ cần có (không kiểm tra độ dài: tài khoản cũ có thể ngắn hơn).
 * Hàm thuần: trả key i18n của câu lỗi, không lỗi thì undefined.
 */
export const validateLogin = (d: LoginForm): LoginErrors => {
  const tel = toVnMobile(d.phone)
  return {
    phone: !tel ? 'AUTH_PHONE_REQUIRED_M' : !isVnMobile(tel) ? 'AUTH_PHONE_INVALID_M' : undefined,
    password: d.password ? undefined : 'AUTH_PASSWORD_REQUIRED_M',
  }
}

const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
/** Mật khẩu mới tối thiểu (khớp đổi mật khẩu ở tab Tài khoản). */
export const MIN_PASSWORD = 6

/**
 * Tạo tài khoản: đủ họ, tên, email đúng định dạng, số di động Việt Nam, mật khẩu >= 6 ký tự, nhập lại trùng khớp, và đã tích đồng ý điều khoản.
 * Hàm thuần: trả key i18n của câu lỗi, không lỗi thì undefined.
 */
export const validateRegister = (d: RegisterForm): RegisterErrors => {
  const tel = toVnMobile(d.phone)
  const email = d.email.trim()
  return {
    lastName: d.lastName.trim() ? undefined : 'AUTH_LAST_NAME_REQUIRED_M',
    firstName: d.firstName.trim() ? undefined : 'AUTH_FIRST_NAME_REQUIRED_M',
    email: !email ? 'AUTH_EMAIL_REQUIRED_M' : !EMAIL.test(email) ? 'AUTH_EMAIL_INVALID_M' : undefined,
    phone: !tel ? 'AUTH_PHONE_REQUIRED_M' : !isVnMobile(tel) ? 'AUTH_PHONE_INVALID_M' : undefined,
    password: !d.password ? 'AUTH_PASSWORD_REQUIRED_M' : d.password.length < MIN_PASSWORD ? 'AUTH_PASSWORD_MIN_M' : undefined,
    confirmPassword: !d.confirmPassword
      ? 'AUTH_CONFIRM_PASSWORD_REQUIRED_M'
      : d.confirmPassword !== d.password
        ? 'AUTH_CONFIRM_PASSWORD_MISMATCH_M'
        : undefined,
    agree: d.agree ? undefined : 'AUTH_AGREE_REQUIRED_M',
  }
}

/** Màn Đặt lại mật khẩu (bước nhập số điện thoại): bắt buộc + đúng số di động Việt Nam. */
export const validateForgotPhone = (phone: string): string | undefined => {
  const tel = toVnMobile(phone)
  return !tel ? 'AUTH_PHONE_REQUIRED_M' : !isVnMobile(tel) ? 'AUTH_PHONE_INVALID_M' : undefined
}

/** Mã OTP: đủ `OTP_LENGTH` chữ số. */
export const validateOtp = (otp: string): string | undefined =>
  !otp ? 'AUTH_OTP_REQUIRED_M' : new RegExp(`^\\d{${OTP_LENGTH}}$`).test(otp) ? undefined : 'AUTH_OTP_INVALID_M'
