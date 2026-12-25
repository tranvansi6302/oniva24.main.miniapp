import type { Session } from 'oniva-kit/auth/session'
import type { LoginRole } from './role'

/**
 * Phiên đăng nhập giả dùng khi phát triển (`VITE_MOCK_AUTH=true`, chỉ có tác dụng ở chế độ dev).
 * Khớp thông tin tài khoản mẫu trong `features/auth/mock.ts` và `features/account/mock.ts`.
 */
export const MOCK_SESSION_ROLE: LoginRole = 'customer'

export const createMockSession = (): { role: LoginRole; session: Session } => ({
  role: MOCK_SESSION_ROLE,
  session: {
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    user: {
      id: '5',
      name: 'Thái Bảo',
      email: 'nguyenthaibao.haugiang@gmail.com',
      avatar: 'https://picsum.photos/200',
    },
  },
})
