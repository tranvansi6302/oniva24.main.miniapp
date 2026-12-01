import { clearQueries } from 'homebooking-kit/cache/query'

/**
 * Phiên bản dạng dữ liệu màn hình lưu trong IndexedDB (createQuery). Tăng số này khi DTO / dữ liệu đã map đổi dạng:
 * lần mở đầu tiên của bản mới xoá bản lưu cũ, màn không đọc nhầm dữ liệu kiểu cũ. Cập nhật app bình thường thì giữ nguyên.
 */
export const CACHE_VERSION = 1
const KEY = 'app-cache-version'

/** Gọi lúc khởi động, trước lần vẽ đầu. */
export const checkCacheVersion = () => {
  try {
    if (localStorage.getItem(KEY) === String(CACHE_VERSION)) return
    clearQueries()
    localStorage.setItem(KEY, String(CACHE_VERSION))
  } catch {
    // WebView chặn localStorage: bỏ qua, cache vẫn chạy như cũ
  }
}
