import { createSignal } from 'solid-js'
import { env } from '@/core/config/env'
import { accessToken, clearSession, initSession, saveSession, session, sessionRole } from '@/core/auth/session'
import { locale } from '@/core/i18n/i18n'
import { createHttpClient } from 'oniva-kit/http/http-client'
import { type HttpError } from 'oniva-kit/http/http-error'
import { createMockFetch } from 'oniva-kit/http/mock'
import { unwrapEnvelope } from 'oniva-kit/http/envelope'
import { toSessionPayload, type AuthResultDto } from '@/core/auth/session-payload'

/**
 * Client REST dùng trong toàn app. Service của feature gọi:
 *
 *   api.get<NoticeDto[]>('/notices', { query: { page, pageSize } })
 *   api.post<LoginDto>('/auth/login', body, { auth: false })
 *
 * Đã lo sẵn: gốc API theo .env, timeout, thử lại GET, gắn `Authorization: <token>` (token thô, backend không nhận "Bearer"), `Accept-Language`,
 * bóc envelope, làm mới token một lần khi 401 (các request đang chờ dùng chung một lần làm mới),
 * hết phiên → xoá phiên + báo `sessionExpired()` để app mở màn đăng nhập. `VITE_API_MOCK=true` → dữ liệu giả.
 * Loading được handler UI quản lý riêng, HTTP không tự bật lớp phủ.
 */
export const api = createHttpClient({
  baseUrl: env.apiBaseUrl,
  timeout: env.apiTimeout,
  // `import.meta.env.DEV` viết thẳng ở đây để bản build bỏ hẳn code mock
  fetch: import.meta.env.DEV && env.apiMock ? createMockFetch(env.apiBaseUrl) : undefined,
  unwrap: (body, c) => parseJsonData(unwrapEnvelope(body, { method: c.method, url: c.path })),
})

/** Backend Oniva có API trả `data` của envelope là chuỗi JSON (`"{\"Items\":[…]}"`): parse ra object; chuỗi thường giữ nguyên. */
export function parseJsonData(data: unknown): unknown {
  if (typeof data !== 'string') return data
  const s = data.trim()
  if (!/^[[{]/.test(s)) return data
  try {
    return JSON.parse(s) as unknown
  } catch {
    return data
  }
}

// ---- header ----
api.interceptors.request((c) => {
  c.headers['Accept-Language'] ??= locale()
  const token = accessToken()
  // backend Oniva nhận access token THÔ trong Authorization, KHÔNG có tiền tố "Bearer " (có "Bearer" thì trả 500
  // "JWT is not well formed"). Bản web Oniva cũng gửi như vậy.
  if (c.auth !== false && token) c.headers.Authorization ??= token
  return c
})

// ---- hết phiên ----
const [expiredAt, setExpiredAt] = createSignal(0)
/** Đổi giá trị mỗi lần phiên hết hạn và không làm mới được (app nghe để mở màn đăng nhập). */
export const sessionExpired = expiredAt

// ---- làm mới token khi 401 ----
let refreshing: Promise<boolean> | null = null

const refreshToken = (): Promise<boolean> => {
  const rt = session()?.refreshToken
  if (!env.authRefreshPath || !rt) return Promise.resolve(false)
  refreshing ??= api
    // backend yêu cầu cả cặp token hiện tại (access token có thể đã hết hạn); trả cặp mới, thay cả hai
    .post<AuthResultDto>(env.authRefreshPath, { accessToken: session()?.accessToken, refreshToken: rt }, { auth: false, retry: 0 })
    .then((data) => {
      const role = sessionRole()
      if (!role) throw new Error('Không xác định được vai trò của phiên')
      return saveSession(toSessionPayload({ refreshToken: rt, ...data }), role)
    })
    .then(
      () => true,
      () => false,
    )
    .finally(() => (refreshing = null))
  return refreshing
}

api.interceptors.error(async (error: HttpError, c, replay) => {
  if (!error.isUnauthorized || c.auth === false || c.meta.retriedAfterRefresh) return undefined
  const sent = c.headers.Authorization
  // Token của request khác token hiện tại: request khác đã đổi token rồi, chỉ cần gọi lại bằng token mới.
  const changed = () => session()?.accessToken !== sent
  // Còn trùng thì đọc lại phiên từ host TRƯỚC khi làm mới: mini app khác (Student / Giảng viên) có thể đã làm mới và ghi cặp
  // token mới (refresh token đã xoay) lên host lúc app này nằm nền. Làm mới bằng cặp cũ sẽ bị từ chối rồi xoá phiên
  // chung của cả SuperApp → vào lại mini app kia bị 401.
  if (!changed()) await initSession().catch(() => undefined)
  if (changed() || (await refreshToken())) {
    const { Authorization: _drop, ...headers } = c.headers
    return replay({ ...c, headers, meta: { ...c.meta, retriedAfterRefresh: true } })
  }
  // Làm mới bị từ chối: đọc host một lần nữa, nếu đã có phiên mới hơn thì dùng, không xoá phiên.
  await initSession().catch(() => undefined)
  if (changed()) {
    const { Authorization: _drop, ...headers } = c.headers
    return replay({ ...c, headers, meta: { ...c.meta, retriedAfterRefresh: true } })
  }
  if (session()) {
    await clearSession()
    setExpiredAt(Date.now())
  }
  return undefined
})
