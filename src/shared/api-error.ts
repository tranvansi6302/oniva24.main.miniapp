import { errorMessage, isHttpError } from 'oniva-kit/http/http-error'
import { t } from '@/core/i18n/i18n'

/** `messageCode` của backend (theo `docs/auth-flow.md`) → key i18n của câu báo lỗi. */
const AUTH_ERROR_KEYS: Record<string, string> = {
  ERR_USER_ACCOUNT_INVALID_CREDENTIALS: 'AUTH_ERR_INVALID_CREDENTIALS_M',
  ERR_USER_ACCOUNT_TEL_NOT_FOUND: 'AUTH_ERR_TEL_NOT_FOUND_M',
  ERR_USER_ACCOUNT_NOT_FOUND: 'AUTH_ERR_TEL_NOT_FOUND_M',
  ERR_USER_ACCOUNT_TEL_EXISTED: 'AUTH_ERR_TEL_EXISTED_M',
  ERR_USER_ACCOUNT_EMAIL_EXISTED: 'AUTH_ERR_EMAIL_EXISTED_M',
  ERR_USER_ACCOUNT_EMAIL_NOT_FOUND: 'AUTH_ERR_EMAIL_NOT_FOUND_M',
  ERR_USER_ACCOUNT_INVALID_OTP: 'AUTH_ERR_INVALID_OTP_M',
  ERR_USER_ACCOUNT_UNACTIVED: 'AUTH_ERR_UNACTIVED_M',
  ERR_USER_ACCOUNT_NOT_ACTIVED: 'AUTH_ERR_UNACTIVED_M',
  ERR_USER_ACCOUNT_BANNED: 'AUTH_ERR_BANNED_M',
  ERR_USER_ACCOUNT_DELETED: 'AUTH_ERR_DELETED_M',
}

/** Backend có lúc chỉ trả câu tiếng Anh (vd. "UserAccount with this email already exist") không kèm messageCode → nhận ra theo nội dung. */
const keyFromText = (message: string): string | undefined => {
  const m = message.toLowerCase()
  if (!m.includes('exist')) return undefined
  if (m.includes('email')) return 'AUTH_ERR_EMAIL_EXISTED_M'
  if (m.includes('tel')) return 'AUTH_ERR_TEL_EXISTED_M'
  return undefined
}

/** Câu báo lỗi auth cho người dùng: mã lỗi đã biết → câu theo ngôn ngữ app, còn lại → câu chung của `errorMessage`. */
export const authErrorMessage = (e: unknown): string => {
  const key = isHttpError(e) ? (AUTH_ERROR_KEYS[e.code.toUpperCase()] ?? keyFromText(e.message)) : undefined
  return key ? t(key) : errorMessage(e)
}
