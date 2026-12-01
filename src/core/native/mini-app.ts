import { hostBridge, isNative } from 'homebooking-kit/native/host'
import type { LoginRole } from '@/core/auth/role'

type OpenDeeplink = (args: { url: string }) => unknown
export type MiniAppOpen = { kind: 'opened' } | { kind: 'unavailable' } | { kind: 'failed'; reason: string }

const reasonOf = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (value instanceof Error) return value.message
  if (value && typeof value === 'object') {
    const data = value as Record<string, unknown>
    const code = typeof data.code === 'string' || typeof data.code === 'number' ? String(data.code) : ''
    for (const key of ['message', 'errMsg', 'errorMessage', 'description', 'detail']) {
      if (typeof data[key] === 'string' && data[key]) return code ? `${data[key]} (${code})` : data[key]
    }
    if (data.error && data.error !== value) return reasonOf(data.error)
    try {
      return JSON.stringify(value, (key, field) => (/token|password|secret|authorization/i.test(key) ? '[ẩn]' : field)).slice(0, 300)
    } catch {
      return 'SuperApp trả lỗi không đọc được'
    }
  }
  return String(value)
}

/** AppId của mini app chính (đăng nhập) và mini app riêng của từng vai trò. */
export const MAIN_APP_ID = 'homebooking.main'
export const ROLE_APP_ID: Record<LoginRole, string> = { customer: 'homebooking.customer', partner: 'homebooking.partner' }

/**
 * Mở mini app khác qua deeplink của SuperApp:
 * `window.ejsc.openDeeplink({ url: 'homebooking://mini-app/open?id=<appId>&replace=true' })` (doc-sp README mục 6).
 * `replace=true`: mini app vai trò thay cho mini app hiện tại, không mở chồng lên.
 * Phân biệt trình duyệt không có bridge và host báo không mở được mini app để màn gọi không giả làm trang của app vai trò.
 */
export const openMiniApp = (appId: string): Promise<MiniAppOpen> => openDeeplinkUrl(`homebooking://mini-app/open?id=${appId}&replace=true`)

/**
 * Gọi `window.ejsc.openDeeplink({ url })` với url đầy đủ (vd dạng `homebooking://mini-app/open?id=<appId>&replace=true`).
 * Native resolve với `data` khi mở được, reject `{ code, message }` khi lỗi.
 */
export const openDeeplinkUrl = async (url: string): Promise<MiniAppOpen> => {
  const host = hostBridge()
  const open = host?.openDeeplink as OpenDeeplink | undefined
  if (!host || typeof open !== 'function') return isNative() ? { kind: 'failed', reason: 'SuperApp chưa có chức năng mở mini app' } : { kind: 'unavailable' }
  try {
    // Bridge bản cũ chỉ gửi lệnh rồi trả void; đợi callback sẽ báo timeout dù mini app đã mở.
    const result = (await open.call(host, { url })) as { success?: boolean; error?: unknown } | undefined
    if (result?.success === false || result?.error) return { kind: 'failed', reason: reasonOf(result.error ?? result) }
    return { kind: 'opened' }
  } catch (error) {
    return { kind: 'failed', reason: reasonOf(error) }
  }
}

/** Mở mini app của vai trò đang đăng nhập. */
export const openRoleApp = (role: LoginRole) => openMiniApp(ROLE_APP_ID[role])
