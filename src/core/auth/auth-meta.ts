import { accessToken } from '@/core/auth/session'

/**
 * Header cho lời gọi gRPC cần đăng nhập: `client.getSession({}, { meta: authMeta() })`.
 * gRPC của backend nhận `Authorization: Bearer <token>` (khác REST: `core/http/api.ts` gửi token thô). Chưa đăng nhập thì không có Authorization.
 * Đọc token ở thời điểm gọi nên luôn là phiên hiện tại. Đăng nhập không cần (API công khai).
 */
export const authMeta = (): Record<string, string> => {
  const token = accessToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}
