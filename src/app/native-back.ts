/**
 * Vuốt mép trái của iOS (WKWebView) tự chạy hiệu ứng lùi trang của hệ điều hành, rồi mới báo `popstate` cho web.
 * NavStack lúc đó lại trượt màn đóng thêm một lần nữa → thấy giật hai nhịp. Cử chỉ vuốt của chính NavStack đã tắt (`gesture: null`
 * ở App.tsx), nên chỗ này chỉ nhận diện vuốt mép của hệ điều hành: hiệu ứng đã chạy rồi thì màn đóng NGAY, không trượt lại.
 * Nút quay lại / back của Android không đi qua đây nên vẫn trượt như cũ.
 */
const EDGE_PX = 30
const MIN_SWIPE_PX = 40
/** popstate của một cú vuốt mép đến sau lúc nhả tay không quá khoảng này. */
const POPSTATE_WAIT_MS = 1500
/** Cờ giữ đủ lâu để cả hiệu ứng đóng của NavStack (~0.35 s) chạy hết. */
const FLAG_MS = 800

/** Cú chạm bắt đầu ở mép trái và kéo sang phải đủ xa. */
export const isEdgeSwipe = (startX: number, endX: number) => startX <= EDGE_PX && endX - startX >= MIN_SWIPE_PX

let swipedAt = -Infinity
let nativeBack = false

/** Đang đóng màn do vuốt mép của hệ điều hành (hiệu ứng đã chạy xong ở phía hệ điều hành). */
export const isNativeBack = () => nativeBack

if (typeof window !== 'undefined') {
  let startX = -1
  window.addEventListener('touchstart', (e) => (startX = e.touches[0]?.clientX ?? -1), { capture: true, passive: true })
  window.addEventListener(
    'touchend',
    (e) => {
      const endX = e.changedTouches[0]?.clientX ?? -1
      if (startX >= 0 && isEdgeSwipe(startX, endX)) swipedAt = performance.now()
      startX = -1
    },
    { capture: true, passive: true },
  )
  // đăng ký trước NavStack (App.tsx import file này) nên chạy trước handler popstate của NavStack
  window.addEventListener('popstate', () => {
    if (performance.now() - swipedAt > POPSTATE_WAIT_MS) return
    swipedAt = -Infinity
    nativeBack = true
    setTimeout(() => (nativeBack = false), FLAG_MS)
  })
}
