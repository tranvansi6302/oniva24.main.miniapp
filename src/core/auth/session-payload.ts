/**
 * `data` của POST /auth/login/result và POST /auth/refresh (dùng chung sinh viên / HomeBooking). Hạn token tính bằng Unix GIÂY.
 * Tài liệu: API DEFINE mục 2.2–2.4.
 */
export type AuthResultDto = {
  userId?: number
  accessToken: string
  refreshToken?: string
  accessTokenExpiresAt?: number
  refreshTokenExpiresAt?: number
  ipAddress?: string | null
  account?: { id: number; email?: string; fullName?: string }
}

/**
 * Kết quả đăng nhập / làm mới → payload cho `saveSession` (homebooking-kit): giữ nguyên mọi field của backend (host lưu đủ
 * hạn token, account, ipAddress qua `ejsc.saveAuth`), thêm `user` (id, tên, email) để app đọc thống nhất.
 */
export const toSessionPayload = (dto: AuthResultDto) => ({
  ...dto,
  user: { id: String(dto.account?.id ?? dto.userId ?? ''), name: dto.account?.fullName || undefined, email: dto.account?.email || undefined },
})
