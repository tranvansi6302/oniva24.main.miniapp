import { fetchLangsRaw } from './lang-source'
import { checkedKey, getItem, setItem } from 'homebooking-kit/cache/storage'

/**
 * Phần nặng của việc kiểm tra dữ liệu mới: tải, thu gọn, hash, so với bản lưu, ghi IndexedDB.
 * Chạy trong sync.worker.ts nên không chiếm luồng chính; app chỉ nhận lại kết quả.
 * Thêm một loại dữ liệu "tải một lần, lưu lại" (danh mục, icon…) = thêm một dòng vào SOURCES,
 * hàm trả chuỗi JSON đã thu gọn.
 */
export const SOURCES = {
  langs: fetchLangsRaw,
}
export type SourceName = keyof typeof SOURCES

// hash lưu riêng: so sánh không phải đọc cả bản lưu ra
export const hashKey = (name: SourceName) => `${name}:hash`

export type Cached = { raw: string; hash: string; checkedAt: number }

export type SyncResult =
  { type: 'same'; hash: string; checkedAt: number } | { type: 'changed'; raw?: string; hash: string; checkedAt: number } | { type: 'error'; message: string }

export type SyncRequest = { name: SourceName; withData: boolean }

// FNV-1a: đủ để biết dữ liệu có đổi không
export const fnv = (s: string) => {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36) + ':' + s.length
}

/** `withData`: trả kèm chuỗi JSON khi có bản mới (để dùng ngay). Tải nền thì không cần: bản mới chỉ
 * được lưu lại, lần mở sau mới đọc — khỏi chuyển cả khối dữ liệu về luồng chính. */
export const sync = async ({ name, withData }: SyncRequest): Promise<SyncResult> => {
  try {
    const raw = await SOURCES[name]()
    const hash = fnv(raw)
    const checkedAt = Date.now()
    await setItem(checkedKey(name), checkedAt)
    // không đổi: không ghi lại (khỏi chép cả khối xuống bộ nhớ máy mỗi lần mở app)
    if ((await getItem<string>(hashKey(name))) === hash) return { type: 'same', hash, checkedAt }
    await setItem(name, { raw, hash, checkedAt } satisfies Cached)
    await setItem(hashKey(name), hash) // ghi sau dữ liệu: lỡ ghi dở thì lần sau chỉ tải lại
    return { type: 'changed', raw: withData ? raw : undefined, hash, checkedAt }
  } catch (e) {
    return { type: 'error', message: e instanceof Error ? e.message : String(e) }
  }
}
