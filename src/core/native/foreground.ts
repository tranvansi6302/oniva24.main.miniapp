/** Chờ tối đa bao lâu để trang hiện lại; quá hạn thì vẫn đi tiếp, không treo luồng đăng nhập. */
const VISIBLE_TIMEOUT = 3000
/** WebView ẩn có thể không chạy requestAnimationFrame: mỗi khung hình chờ tối đa chừng này. */
const FRAME_TIMEOUT = 100

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const nextFrame = () =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, FRAME_TIMEOUT)
    requestAnimationFrame(() => {
      clearTimeout(timer)
      resolve()
    })
  })

const whenVisible = () =>
  new Promise<void>((resolve) => {
    if (document.visibilityState === 'visible') return resolve()
    const done = () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onChange)
      resolve()
    }
    const onChange = () => document.visibilityState === 'visible' && done()
    const timer = setTimeout(done, VISIBLE_TIMEOUT)
    document.addEventListener('visibilitychange', onChange)
  })

/**
 * Đợi WebView này thật sự đứng trước người dùng: trang đã hiện, đã vẽ thêm hai khung hình, rồi nghỉ `settleMs`.
 * Dùng trước khi nhờ host mở màn native mới ngay sau khi quay về từ trình duyệt hệ thống (Custom Tab đăng nhập Google):
 * lúc đó Activity của SuperApp còn đang tiếp tục lại, mở mini app ngay thì WebView mới có thể đứng trắng.
 */
export const waitForForeground = async (settleMs = 0) => {
  await whenVisible()
  await nextFrame()
  await nextFrame()
  if (settleMs > 0) await wait(settleMs)
}
