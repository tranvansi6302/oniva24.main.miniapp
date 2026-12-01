import { createRoot, createSignal } from 'solid-js'
import { callHostFn, hasHostFn, hostWindow, isNative } from 'homebooking-kit/native/host'
import { isExpired, toSession, type Session } from 'homebooking-kit/auth/session'
import { isLoginRole, LOGIN_ROLES, type LoginRole } from './role'

type Raw = Record<string, unknown>
type Stored = { role: LoginRole; session: Session }

/**
 * Một máy chỉ giữ MỘT phiên đăng nhập (khách HOẶC đối tác), dùng chung cho mini app chính và mini app theo vai trò.
 * Phiên chỉ sống trong một lần dùng app: host tự xoá khi thoát hẳn; mở lại Main sau khi Back từ app vai trò vẫn giữ phiên.
 * - SuperApp: phiên lưu ở host (`ejsc.saveAuth` / `getUserInfo` / `logout`), payload kèm `sessionRole` để biết vai trò;
 *   mini app vai trò đọc phiên này. Host thử nghiệm (Ejsc Dev) tách kho theo `sessionRole`, nên lưu vai trò mới thì xoá
 *   kho của vai trò còn lại.
 * - Trình duyệt: sessionStorage (đóng tab là mất), một key duy nhất.
 * Đăng nhập vai trò khác phải đăng xuất trước; lỡ lưu đè thì phiên cũ cũng bị xoá.
 *
 * SuperApp bản có khoá app (Android, `hostManagesSession()`): native tự xoá phiên mỗi lần mở app, có màn khoá
 * `#/relock` và chỉ giữ MỘT kho phiên → KHÔNG gọi `logout` trước `saveAuth` (native coi `logout` là đăng xuất hẳn:
 * đóng mọi mini-app, về màn gốc). Mọi WebView đọc lại phiên khi native báo phiên đổi (`watchHostSession`).
 * Xem AUTH_LOCK_FLOW.md của native.
 */
const STORAGE_KEY = 'homebooking_session'
/** Key localStorage của các bản cũ (lưu lâu dài): luôn xoá. */
const LEGACY_KEYS = [STORAGE_KEY, ...LOGIN_ROLES.map((role) => `${STORAGE_KEY}_${role}`)]

const [current, setCurrent] = createRoot(() => createSignal<Stored | null>(null))
/** Mốc native báo đăng xuất hẳn (`user_logout`): đổi mỗi lần, kể cả khi trước đó đã không có phiên trong bộ nhớ. */
const [hostLoggedOutAt, setHostLoggedOutAt] = createRoot(() => createSignal(0))
export const hostLoggedOut = hostLoggedOutAt

/** Host thử nghiệm Ejsc Dev (Flutter): tách kho phiên; SuperApp có khoá cũng dùng Flutter nhưng chỉ có một kho. */
const isEjscDev = () => !!(hostWindow() as Window & { flutter_inappwebview?: unknown }).flutter_inappwebview && !hostManagesSession()

/**
 * SuperApp tự quản phiên: xoá phiên khi mở app, khoá app khi chuyển nền (có bridge `reportUnlockFailed`).
 * Khi đó mini-app KHÔNG tự xoá phiên lúc khởi động (main.tsx) — màn khoá là một WebView `homebooking.main` mới, xoá là mất phiên.
 */
export const hostManagesSession = () => isNative() && hasHostFn('reportUnlockFailed')

// ---- mã đăng nhập (mã SV / email) cho màn khoá: API làm mới token không trả, nên nhớ lại để lần lưu sau vẫn có ----
const LOGIN_ID_KEY = 'homebooking_last_login_id'
type LoginId = { role: LoginRole; id: string }

const readLoginId = (): LoginId | null => {
  try {
    const v = JSON.parse(localStorage.getItem(LOGIN_ID_KEY) ?? 'null') as Raw | null
    return v && isLoginRole(v.role) && typeof v.id === 'string' && v.id ? { role: v.role, id: v.id } : null
  } catch {
    return null
  }
}

/** Mã đăng nhập đã nhớ của đúng vai trò `role` (màn khoá dùng khi payload của host thiếu `loginId`). */
export const rememberedLoginId = (role: LoginRole) => {
  const saved = readLoginId()
  return saved?.role === role ? saved.id : ''
}

/** Gắn `loginId` vào payload lưu phiên: có sẵn thì nhớ lại, thiếu (làm mới token) thì lấy bản đã nhớ của cùng vai trò. */
const withLoginId = (payload: Raw, role: LoginRole): Raw => {
  const id = typeof payload.loginId === 'string' ? payload.loginId.trim() : ''
  if (id) {
    try {
      localStorage.setItem(LOGIN_ID_KEY, JSON.stringify({ role, id }))
    } catch {
      /* chế độ riêng tư */
    }
    return payload
  }
  const saved = readLoginId()
  return saved?.role === role ? { ...payload, loginId: saved.id } : payload
}

export const session = () => current()?.session ?? null
/** Vai trò của phiên đang đăng nhập (null khi chưa đăng nhập). */
export const sessionRole = () => current()?.role ?? null
/** Phiên của đúng vai trò `role`; đang đăng nhập vai trò khác thì null. */
export const sessionFor = (role: LoginRole) => (sessionRole() === role ? session() : null)
export const isLoggedIn = (role?: LoginRole) => !!(role ? sessionFor(role) : session())
export const accessToken = () => session()?.accessToken

const usable = (value: Session | null) => (value && (!isExpired(value.accessToken) || value.refreshToken) ? value : null)

const readStorage = (): Stored | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    const data = raw ? (JSON.parse(raw) as Raw) : null
    const value = data && usable(toSession(data.session as Raw))
    return value && isLoginRole(data.role) ? { role: data.role, session: value } : null
  } catch {
    return null
  }
}

const writeStorage = (value: Stored | null) => {
  try {
    if (value) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    else sessionStorage.removeItem(STORAGE_KEY)
    for (const key of LEGACY_KEYS) localStorage.removeItem(key)
  } catch {
    // Chế độ riêng tư: phiên vẫn được giữ trong bộ nhớ đến khi đóng app.
  }
}

/** `getUserInfo` theo vai trò; payload có `sessionRole` thì tin vai trò đó (host chỉ có một kho trả cùng payload). */
const readHost = async (role: LoginRole): Promise<Stored | null> => {
  const { ok, data } = await callHostFn(['getUserInfo'], { sessionRole: role })
  const value = ok ? usable(toSession(data)) : null
  return value ? { role: isLoginRole(data.sessionRole) ? data.sessionRole : role, session: value } : null
}

const logoutHost = (role: LoginRole) => callHostFn(['logout', 'removeAuth'], { sessionRole: role }, 3000)

const readNative = async (): Promise<Stored | null> => {
  // Host thật có một kho; Ejsc Dev tách kho. Ưu tiên vai trò đăng nhập gần nhất để không chọn nhầm kho cũ.
  // Đọc phiên không bao giờ được gọi logout: getUserInfo thất bại tạm thời không đồng nghĩa người dùng đăng xuất.
  const preferred = readLoginId()?.role ?? 'customer'
  for (const delay of [0, 200, 500]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay))
    const first = await readHost(preferred)
    if (first) return first
    const other = await readHost(preferred === 'customer' ? 'partner' : 'customer')
    if (other) return other
  }
  return null
}

let pending: Promise<Stored | null> | null = null
let first: Promise<Stored | null> | null = null
let pendingRevision = -1
let revision = 0

/** Đọc phiên duy nhất từ host hoặc sessionStorage (mở app, app quay lại). */
export const initSession = () => {
  if (pending && pendingRevision === revision) return pending
  const readRevision = revision
  pendingRevision = readRevision
  const task = (async () => {
    const next = isNative() ? await readNative() : readStorage()
    if (readRevision === revision && (next || !current())) setCurrent(next)
    return next
  })()
  const wrapped = task.finally(() => {
    if (pending === wrapped) pending = null
  })
  pending = wrapped
  first ??= pending
  return pending
}

/** Đợi lần đọc phiên đầu tiên. */
export const sessionReady = () => first ?? initSession()

/** Lưu phiên của vai trò vừa đăng nhập (hoặc vừa làm mới token); phiên của vai trò còn lại bị xoá. */
export const saveSession = async (payload: Raw | Session, role: LoginRole) => {
  const value = toSession(payload as Raw)
  if (!value) throw new Error('Phiên đăng nhập không hợp lệ')
  if (isNative()) {
    // chỉ Ejsc Dev tách kho theo vai trò mới cần xoá kho kia; SuperApp chỉ có một kho, `saveAuth` ghi đè
    if (isEjscDev()) for (const other of LOGIN_ROLES) if (other !== role) await logoutHost(other)
    const body = withLoginId(payload as Raw, role)
    const { ok, data } = await callHostFn(['saveAuth', 'saveLoginSession', 'setAuthSession'], { ...body, sessionRole: role }, 5000)
    if (!ok) throw new Error('Không lưu được phiên đăng nhập vào ứng dụng')
    // đang khoá mà đăng nhập bằng tài khoản khác: native không lưu, tự đăng xuất hẳn
    if (data.loggedOut === true) {
      setCurrent(null)
      throw new Error('Tài khoản không khớp với phiên đang khoá')
    }
  } else writeStorage({ role, session: value })
  revision++
  setCurrent({ role, session: value })
  return value
}

/** Đăng xuất: xoá sạch phiên ở máy (mọi vai trò). */
export const clearSession = async () => {
  revision++
  if (isEjscDev()) for (const role of LOGIN_ROLES) await logoutHost(role)
  else if (isNative()) await logoutHost(sessionRole() ?? 'customer')
  writeStorage(null)
  setCurrent(null)
}

/**
 * SuperApp: đọc lại phiên khi native báo phiên đổi — WebView khác làm mới token / đăng nhập (`user_login`), vừa mở
 * khoá (`app_unlocked`), đăng xuất hẳn (`user_logout`). Không đọc lại thì WebView này cầm token cũ: backend chỉ giữ
 * một phiên nên token cũ bị từ chối → làm mới thất bại → tự đăng xuất. Gọi một lần lúc khởi động.
 */
export const watchHostSession = () => {
  if (!isNative()) return
  window.addEventListener('ejsc:native-event', (e) => {
    const name = (e as CustomEvent<{ eventName?: string }>).detail?.eventName
    // đăng xuất hẳn (tài khoản khác ở màn khoá, sai quá số lần…): xoá phiên + báo về màn gốc (M4). Không chỉ đọc lại:
    // trang tải lại lúc đang khoá đã không có phiên (native trả "App is locked") → đọc lại không đổi gì → kẹt ở màn trống
    if (name === 'user_logout') {
      revision++
      setCurrent(null)
      setHostLoggedOutAt(Date.now())
      return
    }
    if (name === 'user_login' || name === 'app_unlocked') {
      revision++
      void initSession()
    }
  })
}
