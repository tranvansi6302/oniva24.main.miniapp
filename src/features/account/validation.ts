import { isVnMobile, normalizeVnPhone } from '@/features/account/contact'
import type { PasswordDraft, ProfileDraft } from '@/features/account/types'

/**
 * Kiểm tra form của feature tài khoản. Hàm thuần: trả key i18n của câu lỗi (màn gọi t()), không lỗi thì undefined.
 */
export type FieldErrors<K extends string> = Partial<Record<K, string>>

/** Không còn lỗi nào. */
export const isValid = (errors: Record<string, string | undefined>) => Object.values(errors).every((x) => !x)

const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const OTP = /^\d{6}$/
const MIN_PASSWORD = 6
const MIN_BIRTH_YEAR = 1900

/** Ngày sinh (YYYY-MM-DD, không bắt buộc) và CCCD (không bắt buộc, đủ 12 chữ số). */
export const validateProfile = (d: ProfileDraft, now = new Date()): FieldErrors<'birthDate' | 'idCard'> => {
  const errors: FieldErrors<'birthDate' | 'idCard'> = {}
  if (d.birthDate) {
    const year = Number(d.birthDate.slice(0, 4))
    if (!(year >= MIN_BIRTH_YEAR && year <= now.getFullYear())) errors.birthDate = 'ACCOUNT_BIRTH_DATE_INVALID_M'
    else if (new Date(`${d.birthDate}T00:00:00`).getTime() > now.getTime()) errors.birthDate = 'ACCOUNT_BIRTH_DATE_FUTURE_M'
  }
  if (d.idCard && !/^\d{12}$/.test(d.idCard)) errors.idCard = 'ACCOUNT_ID_CARD_INVALID_M'
  return errors
}

/** Đổi mật khẩu: đủ ba ô, mật khẩu mới ≥ 6 ký tự, xác nhận trùng khớp. */
export const validatePassword = (d: PasswordDraft): FieldErrors<keyof PasswordDraft> => ({
  oldPassword: d.oldPassword ? undefined : 'ACCOUNT_OLD_PASSWORD_REQUIRED_M',
  newPassword: !d.newPassword ? 'ACCOUNT_NEW_PASSWORD_REQUIRED_M' : d.newPassword.length < MIN_PASSWORD ? 'ACCOUNT_NEW_PASSWORD_MIN_M' : undefined,
  confirmPassword: !d.confirmPassword
    ? 'ACCOUNT_CONFIRM_PASSWORD_REQUIRED_M'
    : d.confirmPassword !== d.newPassword
      ? 'ACCOUNT_CONFIRM_PASSWORD_MISMATCH_M'
      : undefined,
})

/** Email mới: bắt buộc, đúng định dạng, khác email hiện tại (không phân biệt hoa thường). */
export const validateNewEmail = (raw: string, current: string): string | undefined => {
  const email = raw.trim()
  if (!email) return 'ACCOUNT_NEW_EMAIL_REQUIRED_M'
  if (!EMAIL.test(email)) return 'ACCOUNT_EMAIL_INVALID_M'
  if (current && email.toLowerCase() === current.trim().toLowerCase()) return 'ACCOUNT_NEW_EMAIL_SAME_M'
  return undefined
}

/** Số điện thoại mới: bắt buộc, đúng số di động Việt Nam, khác số hiện tại. */
export const validateNewPhone = (raw: string, current: string): string | undefined => {
  const tel = normalizeVnPhone(raw)
  if (!tel) return 'ACCOUNT_NEW_PHONE_REQUIRED_M'
  if (!isVnMobile(tel)) return 'ACCOUNT_NEW_PHONE_INVALID_M'
  if (current && tel === normalizeVnPhone(current)) return 'ACCOUNT_NEW_PHONE_SAME_M'
  return undefined
}

/** Mã OTP: đúng 6 chữ số. */
export const validateOtp = (otp: string): string | undefined => (!otp ? 'ACCOUNT_OTP_REQUIRED_M' : OTP.test(otp) ? undefined : 'ACCOUNT_OTP_INVALID_M')
