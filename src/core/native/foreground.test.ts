import { afterEach, describe, expect, it, vi } from 'vitest'
import { waitForForeground } from './foreground'

const setVisibility = (state: DocumentVisibilityState) => Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })

afterEach(() => {
  setVisibility('visible')
  vi.useRealTimers()
})

describe('đợi WebView đứng trước người dùng', () => {
  it('trang đang ẩn thì chờ tới khi hiện lại rồi mới đi tiếp', async () => {
    vi.useFakeTimers()
    setVisibility('hidden')
    let done = false
    void waitForForeground(400).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(1000)
    expect(done).toBe(false)
    setVisibility('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(300)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(400)
    expect(done).toBe(true)
  })

  it('host không báo trang hiện thì vẫn đi tiếp sau thời hạn, không treo đăng nhập', async () => {
    vi.useFakeTimers()
    setVisibility('hidden')
    let done = false
    void waitForForeground().then(() => (done = true))
    await vi.advanceTimersByTimeAsync(3500)
    expect(done).toBe(true)
  })
})
