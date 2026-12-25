import { createEffect, createSignal, onCleanup } from 'solid-js'
import { useScreenActive } from 'oniva-design'

/**
 * Đếm ngược chờ gửi lại mã OTP (gọi trong component màn). Tính theo mốc kết thúc nên màn bị che / app ở nền
 * thì ngừng tick mà quay lại vẫn đúng số giây.
 */
export const createCountdown = () => {
  const active = useScreenActive()
  const [endAt, setEndAt] = createSignal(0)
  const [now, setNow] = createSignal(Date.now())
  const seconds = () => Math.max(0, Math.ceil((endAt() - now()) / 1000))

  createEffect(() => {
    if (!active() || seconds() <= 0) return
    const timer = setTimeout(() => setNow(Date.now()), 1000)
    onCleanup(() => clearTimeout(timer))
  })

  return {
    seconds,
    start: (s: number) => {
      const t = Date.now()
      setNow(t)
      setEndAt(t + s * 1000)
    },
  }
}
