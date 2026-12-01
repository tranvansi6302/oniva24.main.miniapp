import { refreshLangs } from '@/core/i18n/i18n'
import { refreshConfigIcons } from '@/core/icons/config-icons'

/** Chu kỳ kiểm tra ngầm khi app đang hiện trên màn hình. */
export const BACKGROUND_SYNC_MS = 5 * 60 * 1000
/** Thoát ra vào lại app: hỏi server ngay, chỉ chặn khi vừa hỏi chưa tới ngần này (tránh bật tắt liên tục). */
const RESUME_MIN_MS = 3 * 1000

/**
 * Cập nhật ngầm không cần thoát app: mỗi 5 phút (chỉ khi app đang hiện; ẩn nền thì dừng) và khi quay lại từ nền
 * (luôn hỏi ngay, thoát ra vào lại là thấy bản mới) hỏi server bộ icon / ảnh và bản dịch, có gì mới thì áp dụng ngay. Gọi một lần lúc khởi động (main.tsx).
 */
export const startBackgroundSync = () => {
  let timer: ReturnType<typeof setInterval> | undefined
  let last = Date.now()
  // chỉ chạy lúc máy rảnh (không giành luồng chính với thao tác / hoạt ảnh trượt màn), icon rồi tới lang, lần lượt từng việc
  const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 5000 }) : setTimeout(fn, 300))
  const run = () => {
    // chế độ tiết kiệm dữ liệu: bỏ qua lượt định kỳ (lần mở app / quay lại vẫn do initConfigIcons / initLangs lo)
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    last = Date.now()
    idle(() => {
      void refreshConfigIcons().finally(() => {
        idle(() => void refreshLangs(true))
      })
    })
  }
  // đếm 5 phút bằng mốc thời gian chứ không tin một bộ hẹn giờ 5 phút duy nhất: WebView/SuperApp có thể làm trễ hoặc đóng băng setInterval dài,
  // nên kiểm tra mỗi 30 giây xem đã đủ 5 phút chưa (nhẹ: chỉ so hai số), và cũng kiểm tra khi người dùng chạm màn hình
  const due = () => document.visibilityState === 'visible' && Date.now() - last >= BACKGROUND_SYNC_MS
  const tick = () => due() && run()
  const stop = () => {
    clearInterval(timer)
    timer = undefined
  }
  const start = () => {
    stop()
    timer = setInterval(tick, 30_000)
  }
  window.addEventListener('pointerdown', tick, { passive: true, capture: true })
  const resume = () => {
    if (document.visibilityState !== 'visible') return stop()
    if (Date.now() - last >= RESUME_MIN_MS) run()
    start()
  }
  document.addEventListener('visibilitychange', resume)
  // một số WebView khôi phục trang từ bộ nhớ đệm (bfcache) thay vì bắn visibilitychange
  window.addEventListener('pageshow', (e) => e.persisted && resume())
  if (document.visibilityState === 'visible') start()
}
