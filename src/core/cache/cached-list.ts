import { createMemo, createSignal } from 'solid-js'
import { checkedKey, getItem } from 'homebooking-kit/cache/storage'
import type { Cached, SourceName, SyncResult } from './sources'

/**
 * Danh sách tải từ server và lưu lại (bản dịch, danh mục…): hiện ngay bản lưu, đồng thời lấy bản mới
 * và áp dụng ngay nếu server đã đổi.
 * 1. Mở app: đọc bản lưu trong IndexedDB và dùng ngay, không chờ mạng.
 * 2. Ngay sau đó một Web Worker tải bản mới, thu gọn, so hash với bản lưu (phần nặng nằm ngoài luồng chính).
 *    Giống nhau: không làm gì. Khác: ghi đè bản lưu và áp dụng luôn, t() đổi chữ ngay trên màn đang mở.
 * 3. Quay lại app từ nền (sau ít nhất FOREGROUND_RECHECK_MS): kiểm tra lại như bước 2, để sửa bản dịch
 *    trên server là thấy mà không cần build lại hay mở lại app.
 * Lần đầu chưa có bản lưu thì chờ tải rồi dùng.
 */

/** cached: đang dùng bản lưu · loading: đang tải · fresh: bản đang dùng là mới nhất ·
 *  saved: đã lưu bản mới nhưng chưa áp dụng (refresh(false)) · error: chưa có bản nào và không tải được */
export type CacheStatus = 'empty' | 'cached' | 'loading' | 'fresh' | 'saved' | 'error'

// quay lại app liên tục (chuyển qua lại giữa các mini app) không tải lại quá dày
const FOREGROUND_RECHECK_MS = 60 * 1000
/** Mở app: chờ server trả lời tối đa ngần này (ms) trước khi vẽ — có bản lưu / lần đầu chưa có gì. */
const FIRST_PAINT_WAIT_MS = 2000
const FIRST_LOAD_WAIT_MS = 3000

// ---- worker: tải + hash + ghi cache ngoài luồng chính ----
// Mỗi lần mở app chỉ dùng một lần → tạo khi cần, xong là tắt, không giữ một luồng nằm không.
let noWorker = false
// dự phòng (WebView không cho tạo worker): nạp client API lúc đó mới cần, không nằm trong bundle khởi động
const syncHere = (name: SourceName, withData: boolean) => import('./sources').then((m) => m.sync({ name, withData }))
const startSync = (name: SourceName, withData: boolean): Promise<SyncResult> => {
  let w: Worker
  try {
    if (noWorker) throw 0
    w = new Worker(new URL('./sync.worker.ts', import.meta.url), { type: 'module' })
  } catch {
    noWorker = true // WebView không cho tạo worker: chạy trên luồng chính
    return syncHere(name, withData)
  }
  return new Promise<SyncResult>((resolve) => {
    w.onmessage = (e: MessageEvent<SyncResult>) => resolve(e.data)
    w.onerror = () => {
      noWorker = true
      resolve(syncHere(name, withData))
    }
    w.postMessage({ name, withData })
  }).finally(() => w.terminate())
}

// từng kho một: máy yếu không phải chạy nhiều worker cùng lúc
let queue: Promise<unknown> = Promise.resolve()
const runSync = (name: SourceName, withData: boolean): Promise<SyncResult> => {
  const run = queue.then(() => startSync(name, withData))
  queue = run.catch(() => undefined)
  return run
}

export const createCachedList = <T, K>(name: SourceName, keyOf: (item: T) => K) => {
  const [items, setItems] = createSignal<T[]>([])
  const [status, setStatus] = createSignal<CacheStatus>('empty')
  const [checkedAt, setCheckedAt] = createSignal(0)
  const byKey = createMemo(() => new Map(items().map((x) => [keyOf(x), x])))

  // hash của bản đang hiển thị (khác hash bản lưu khi đã tải nền bản mới mà chưa mở lại app)
  let shownHash = ''
  const show = (raw: string, hash: string) => {
    setItems(JSON.parse(raw) as T[])
    shownHash = hash
  }

  let inflight: Promise<SyncResult> | null = null

  /** Tải bản mới. `apply` = dùng ngay bản mới (lần đầu, kéo để làm mới); mặc định chỉ lưu lại
   *  cho lần mở sau. */
  const refresh = async (apply = false): Promise<void> => {
    const had = items().length > 0
    setStatus('loading')
    // đang tải nền thì dùng chung lượt đó, không tải hai lần
    const r = await (inflight ??= runSync(name, apply).finally(() => (inflight = null)))
    if (r.type === 'error') return void setStatus(had ? 'cached' : 'error')
    setCheckedAt(r.checkedAt)
    if (r.hash === shownHash) return void setStatus('fresh')
    if (!apply) return void setStatus('saved')
    // bản mới không đi kèm (lượt tải nền, hoặc đã lưu từ trước): đọc từ bản lưu
    const raw = r.type === 'changed' && r.raw ? r.raw : (await getItem<Cached>(name))?.raw
    if (raw) show(raw, r.hash)
    setStatus('fresh')
  }

  // quay lại app từ nền: kiểm tra bản mới (cách lần trước ít nhất FOREGROUND_RECHECK_MS)
  const watchForeground = () =>
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - checkedAt() >= FOREGROUND_RECHECK_MS) void refresh(true)
    })

  let started: Promise<void> | null = null
  /** Gọi một lần lúc khởi động (main.tsx). */
  const init = () =>
    (started ??= getItem<Cached>(name).then(async (cached) => {
      watchForeground()
      // chờ server trả lời một lúc ngắn trước khi vẽ lần đầu (khung vẽ sẵn vẫn che màn): bản dịch đổi thì vẽ luôn bản mới, không hiện chữ cũ rồi mới đổi;
      // chậm quá thì bỏ chờ, bản mới tới sau tự áp dụng
      const waitFor = (p: Promise<unknown>, ms: number) => Promise.race([p, new Promise((r) => setTimeout(r, ms))])
      if (!cached?.raw) return void (await waitFor(refresh(true), FIRST_LOAD_WAIT_MS))
      show(cached.raw, cached.hash)
      setCheckedAt(Math.max(cached.checkedAt, (await getItem<number>(checkedKey(name))) ?? 0))
      setStatus('cached')
      // luôn lấy bản mới khi mở app; worker lo phần nặng nên không cần đợi lúc rảnh
      await waitFor(refresh(true), FIRST_PAINT_WAIT_MS)
    }))

  return { items, status, checkedAt, byKey, refresh, init }
}
