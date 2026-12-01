import { createEffect, createRoot, createSignal } from 'solid-js'
import { createCachedList, type CacheStatus } from '@/core/cache/cached-list'
import type { Lang } from '@/core/cache/lang-source'
import { callHostFn } from 'homebooking-kit/native/host'
import vi from './locales/vi.json'

/**
 * Đa ngôn ngữ, hai nguồn chữ:
 * - Server (GET /common/Lang, key dạng `DEMO_…`): mở app dùng bản lưu trong IndexedDB, bản mới tải ở nền
 *   bằng Web Worker và dùng từ lần mở sau (core/cache/cached-list). Lần đầu chưa có bản lưu thì chờ tải.
 * - File JSON của app (`locales/vi.json`, `en.json`, key dạng `<feature>.<tên>`): chữ riêng của mini app.
 *
 *   t('common.retry')                      // "Thử lại"
 *   t('notices.count', { n: 5 })           // "{n} thông báo" → "5 thông báo"
 *   t('DEMO_AUTH_CALLBACK_RETRY_BTN')       // "Đăng nhập lại" (từ server)
 *
 * Thứ tự tra: server theo ngôn ngữ đang chọn → JSON theo ngôn ngữ → server ngôn ngữ còn lại → JSON tiếng Việt → key.
 * Reactive: đổi `setLocale('en')` hoặc bản dịch nạp xong là mọi chỗ gọi t() đổi theo.
 */
export type Locale = 'vi' | 'en'
export type LangStatus = CacheStatus
type Dict = Record<string, string>

const [locale, setLocaleSignal] = createSignal<Locale>('vi')
const [dicts, setDicts] = createSignal<Partial<Record<Locale, Dict>>>({ vi })

const store = createCachedList<Lang, string>('langs', (l) => l.id)

const LOCALE_KEY = 'homebooking_locale'

export const setLocale = async (l: Locale) => {
  if (!dicts()[l]) {
    const m = (await import('./locales/en.json')) as { default: Dict }
    setDicts((d) => ({ ...d, [l]: m.default }))
  }
  setLocaleSignal(l)
  document.documentElement.lang = l
  try {
    localStorage.setItem(LOCALE_KEY, l)
  } catch {
    /* chỉ đổi cho phiên này */
  }
}

const normalize = (v: unknown): Locale | null => {
  const s = typeof v === 'string' ? v.trim().toLowerCase() : ''
  return s.startsWith('en') ? 'en' : s.startsWith('vi') || s === 'vn' ? 'vi' : null
}

/** Ngôn ngữ ban đầu: theo SuperApp (`getAppLanguage`), không có thì theo lần chọn trước, mặc định tiếng Việt. */
export const initLocale = async () => {
  const { ok, data } = await callHostFn(['getAppLanguage'])
  let l = ok ? normalize(data.language ?? data.lang ?? data.locale) : null
  if (!l) {
    try {
      l = normalize(localStorage.getItem(LOCALE_KEY))
    } catch {
      /* dùng mặc định */
    }
  }
  if (l && l !== locale()) await setLocale(l)
}

/** Nạp bản dịch của server (gọi một lần lúc khởi động). */
export const initLangs = () => store.init()

const pick = (l: Lang | undefined, en: boolean) => (l ? (en ? l.en : l.vn) || undefined : undefined)

export const t = (key: string, vars?: Record<string, string | number>): string => {
  const l = locale()
  const en = l === 'en'
  const r = store.byKey().get(key)
  const text = pick(r, en) ?? dicts()[l]?.[key] ?? pick(r, !en) ?? dicts().vi?.[key] ?? key
  // key của server (DEMO_…) chưa nạp xong thì chưa cảnh báo
  if (import.meta.env.DEV && text === key && !key.startsWith('DEMO_')) console.warn(`[i18n] thiếu key "${key}"`)
  return vars ? text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`)) : text
}

export const { items: langs, status: langStatus, checkedAt: langCheckedAt, refresh: refreshLangs } = store
export { locale }

/**
 * Lưu chữ của các key trong khung vẽ sẵn (boot-shell.html) vào localStorage `boot-texts`, cập nhật mỗi khi bản dịch / ngôn ngữ đổi.
 * Script trong index.html đọc đồng bộ trước lần vẽ đầu → khung khởi động hiện đúng chữ mới nhất, không hiện chữ lúc build rồi mới đổi.
 */
export const saveBootTexts = (keys: string[]) => {
  if (!keys.length) return
  createRoot(() =>
    createEffect(() => {
      const m: Record<string, string> = {}
      for (const k of keys) {
        const v = t(k)
        if (v !== k) m[k] = v
      }
      try {
        localStorage.setItem('boot-texts', JSON.stringify(m))
      } catch {
        /* không lưu được: lần sau khung hiện chữ lúc build */
      }
    }),
  )
}
