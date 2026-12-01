import { createRoot, createSignal } from 'solid-js'
import { registerIcons } from 'homebooking-design/core'
import { getItem, setItem } from 'homebooking-kit/cache/storage'
import { publicApi } from '@/core/http/public-api'
import { fetchBlob, fetchSvgText } from '@/core/http/static-file'

/**
 * Icon và ảnh của app do server cấu hình: GET /common/ConfigIcon/public → [{ id, url, description }], id dạng `DEMO_<MÀN>_<MÔ_TẢ>_M`.
 * - File `.svg`: tải nội dung rồi đăng ký vào bộ icon của homebooking-design theo id, mọi `<Icon name="DEMO_…">` (kể cả icon trong
 *   component của thư viện) tự vẽ lại khi icon đổi, màu theo `currentColor`.
 * - Ảnh (png, webp…): `configImage(id)` trả URL; URL giữ nguyên nhưng file đổi (đè lên cùng tên) thì thêm `?v=<số>` để WebView lấy bản mới.
 * - Id chưa có trên server: hiện `DEMO_DEFAULT_NO_ICON` (server chưa thêm / sai id).
 * Bản đã tải lưu trong IndexedDB: mở app là vẽ ngay, rồi hỏi server ở nền (mở app, 5 phút một lần khi đang dùng, quay lại từ nền).
 */
export const DEFAULT_ICON_ID = 'DEMO_DEFAULT_NO_ICON'
/** Logo dùng chung của app. */
export const LOGO_ID = 'DEMO_LOGO'

type ConfigIconDto = { id?: string | null; url?: string | null; description?: string | null }
/** `svg`: nội dung svg (file .svg), `ver`: số lần nội dung đổi; `tag`: dấu hiệu đổi của ảnh, `rev`: số lần ảnh đã đổi (thêm vào URL). */
type Entry = { url: string; svg?: string; ver?: number; tag?: string; rev: number; blob?: Blob; src?: string }
type Entries = Record<string, Entry>

const STORE_KEY = 'config-icons'
/** Mỗi lần mở app một giá trị: URL ảnh dự phòng (khi chưa lưu được nội dung) thêm vào để không dính bản cũ trong cache HTTP. */
const SESSION = Date.now().toString(36)
/** Lúc mở app, chờ server trả lời tối đa ngần này (ms) trước khi vẽ bằng bản đã lưu. */
const FIRST_PAINT_WAIT_MS = 2000

const [entries, setEntries] = createRoot(() => createSignal<Entries>({}))

const isSvg = (url: string) => /\.svg(?:[?#]|$)/i.test(url)

/** Markup đăng ký vào bộ icon: nội dung svg; chưa tải được nội dung (vd. CORS) thì nhúng file như ảnh (không đổi màu được). */
const markupOf = (e: Entry) =>
  e.svg ?? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><image href="${e.url.replace(/"/g, '%22')}" width="24" height="24"/></svg>`

/** Blob → URL tạm (`src`): giữ một URL cho mỗi blob, blob đổi thì thu hồi URL cũ. */
const blobUrls = new Map<string, { blob: Blob; url: string }>()
const srcOf = (id: string, blob: Blob): string => {
  const cur = blobUrls.get(id)
  if (cur?.blob === blob) return cur.url
  // chưa thu hồi ngay: ảnh đang hiện còn dùng URL cũ cho tới khi ảnh mới giải mã xong (thu hồi sớm là ảnh cũ chớp trống)
  if (cur) setTimeout(() => URL.revokeObjectURL(cur.url), 30_000)
  const url = URL.createObjectURL(blob)
  blobUrls.set(id, { blob, url })
  return url
}

/** Bản lưu vào IndexedDB: bỏ URL tạm (`src`), giữ blob. */
const persistable = (all: Entries): Entries =>
  Object.fromEntries(Object.entries(all).map(([id, e]) => [id, { url: e.url, svg: e.svg, ver: e.ver, tag: e.tag, rev: e.rev, blob: e.blob }]))

/** Đưa bộ icon mới vào app: chỉ đăng ký lại icon svg nào đổi. */
const apply = (next: Entries, prev: Entries) => {
  const changed: Record<string, string> = {}
  for (const [id, e] of Object.entries(next)) {
    if (!isSvg(e.url)) continue
    const old = prev[id]
    if (!old || old.url !== e.url || old.svg !== e.svg) changed[id] = markupOf(e)
  }
  // đăng ký icon TRƯỚC khi đổi signal: nơi đang chờ id này đọc signal thấy có rồi thì tra bộ icon phải ra
  if (Object.keys(changed).length) registerIcons(changed)
  const view: Entries = {}
  for (const [id, e] of Object.entries(next)) view[id] = e.blob ? { ...e, src: srcOf(id, e.blob) } : e
  setEntries(view)
}

// so sánh hai bộ icon theo nội dung (blob chỉ so kích thước, `src` là URL tạm nên bỏ qua)
const sig = (e: Entry) => JSON.stringify([e.url, e.svg, e.ver, e.tag, e.rev, e.blob?.size ?? -1])
const sameEntries = (a: Entries, b: Entries) => {
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((k) => !!b[k] && sig(a[k]!) === sig(b[k]!))
}

/** Dấu vân tay nội dung ảnh: SHA-1 (không có crypto.subtle, vd. http thường ngoài localhost, thì dùng kích thước + loại). */
const fingerprint = async (blob: Blob): Promise<string> => {
  try {
    const d = await crypto.subtle.digest('SHA-1', await blob.arrayBuffer())
    return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return `${blob.size}:${blob.type}`
  }
}

const load = async () => {
  let rows: ConfigIconDto[]
  try {
    // bản công khai (sinh viên, người ngoài, và màn Main trước khi đăng nhập); `/common/ConfigIcon` không có `/public` dành cho giảng viên / thỉnh giảng đã đăng nhập
    rows = (await publicApi.get<ConfigIconDto[]>('/common/ConfigIcon/public')) ?? []
  } catch {
    return // mất mạng / lỗi: giữ bộ đang có
  }
  const prev = entries()
  const next: Entries = {}
  await Promise.all(
    rows.map(async (row) => {
      const id = row?.id?.trim()
      const url = row?.url?.trim()
      if (!id || !url) return
      const old = prev[id]?.url === url ? prev[id] : undefined
      if (isSvg(url)) {
        // hỏi lại server mỗi lượt: đổi nội dung thì thấy ngay; lỗi tải thì giữ nội dung cũ
        const svg = await fetchSvgText(url).catch(() => old?.svg)
        next[id] = { url, svg, ver: (old?.ver ?? 0) + (old && old.svg !== svg ? 1 : 0), rev: 0 }
        return
      }
      // luôn hỏi server nội dung ảnh (no-cache: chưa đổi thì 304, gần như không tốn) và so DẤU VÂN TAY NỘI DUNG với bản đã lưu:
      // không phụ thuộc server có trả ETag / Last-Modified hay CORS có cho đọc header hay không, ảnh đè cùng tên đổi là biết chắc.
      const blob = await fetchBlob(url).catch(() => old?.blob)
      const tag = blob ? await fingerprint(blob) : (old?.tag ?? '')
      const changed = !!old?.tag && !!tag && old.tag !== tag
      next[id] = { url, tag, rev: (old?.rev ?? 0) + (changed ? 1 : 0), blob }
    }),
  )
  if (!Object.keys(next).length || sameEntries(prev, next)) return
  apply(next, prev)
  await setItem(STORE_KEY, persistable(next))
  // ghi vào IndexedDB lỗi thì lần mở sau lại hiện bản cũ trước: báo ra console để biết
  const back = await getItem<Entries>(STORE_KEY)
  const lost = Object.entries(next)
    .filter(([id, e]) => e.blob && !back?.[id]?.blob)
    .map(([id]) => id)
  if (lost.length) console.warn('[config-icons] không lưu được ảnh vào IndexedDB:', lost.join(', '))
}

let inflight: Promise<void> | null = null
/** Hỏi server bộ icon mới và áp dụng ngay nếu có đổi (dùng chung một lượt khi đang tải). */
export const refreshConfigIcons = (): Promise<void> => (inflight ??= load().finally(() => (inflight = null)))

let started: Promise<void> | null = null
/** Gọi một lần lúc khởi động (main.tsx): nạp bản đã lưu (chờ ngắn) để vẽ ngay, bản mới tải nền. */
export const initConfigIcons = (): Promise<void> =>
  (started ??= (async () => {
    const saved = await getItem<Entries>(STORE_KEY)
    if (saved && typeof saved === 'object') apply(saved, {})
    // chờ server trả lời một lúc ngắn (khung vẽ sẵn vẫn che màn): ảnh đổi thì vẽ luôn bản mới ngay lần đầu, không hiện bản cũ rồi mới đổi;
    // server chậm quá thì bỏ chờ, vẽ bản đã lưu, bản mới về sau sẽ tự thay
    const pending = refreshConfigIcons()
    await Promise.race([pending, new Promise((r) => setTimeout(r, saved ? FIRST_PAINT_WAIT_MS : 3000))])
  })())

/**
 * Tên icon thật để vẽ: id `DEMO_…` chưa có trên server (hoặc chưa tải xong) thì dùng `DEMO_DEFAULT_NO_ICON`; tên khác (icon có sẵn
 * của homebooking-design) giữ nguyên. Đọc signal nên dùng trong JSX / effect thì tự cập nhật khi server thêm icon.
 */
export const resolveIconName = (name: string): string => {
  if (!name.startsWith('DEMO_')) return name
  const all = entries()
  // có id VÀ đã tải được nội dung svg: chưa có key, file lỗi / không phải svg → dùng DEMO_DEFAULT_NO_ICON
  const has = (id: string) => !!all[id]?.svg && isSvg(all[id]!.url)
  return has(name) || !has(DEFAULT_ICON_ID) ? name : DEFAULT_ICON_ID
}

/** Khoá đổi mỗi khi icon `name` đổi nội dung hoặc đổi tên thật (để `<Icon>` vẽ lại ngay). */
export const iconKey = (name: string): string => {
  const real = resolveIconName(name)
  return `${real}:${entries()[real]?.ver ?? -1}`
}

/** Ảnh mặc định (`DEMO_DEFAULT_NO_ICON`) khi ảnh thật tải lỗi; rỗng nếu chưa có. */
export const defaultImage = (): string => configImage(DEFAULT_ICON_ID)

/** Server đã có icon / ảnh này chưa (vd. bản tô đặc `_ACTIVE_M` của tab có thể chưa được thêm). */
export const hasConfigIcon = (id: string): boolean => !!entries()[id]

/**
 * URL ảnh theo id (đọc trong JSX / effect thì tự cập nhật khi ảnh đổi). Id chưa có thì dùng ảnh của `DEMO_DEFAULT_NO_ICON`;
 * chưa có luôn thì chuỗi rỗng (chưa tải xong lần đầu).
 */
export const configImage = (id: string): string => {
  const all = entries()
  const e = all[id] ?? all[DEFAULT_ICON_ID]
  if (!e) return ''
  // có bản đã lưu trong máy thì hiện ngay từ đó (không chờ mạng); chưa có thì tải theo URL
  if (e.src) return e.src
  return `${e.url}${e.url.includes('?') ? '&' : '?'}v=${e.rev}.${SESSION}`
}
