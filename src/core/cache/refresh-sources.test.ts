import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { refreshSources } from './refresh-sources'

describe('refreshSources', () => {
  it('query: gọi refetch và chờ loading về false', async () => {
    const [loading, setLoading] = createSignal(false)
    const query = { loading, refetch: vi.fn(() => setLoading(true)) }
    let done = false
    const run = refreshSources([query]).then(() => (done = true))
    await Promise.resolve()
    expect(query.refetch).toHaveBeenCalledOnce()
    expect(done).toBe(false)
    setLoading(false)
    await run
    expect(done).toBe(true)
  })

  it('danh sách: gọi reset; hàm: gọi và chờ promise', async () => {
    const list = { reset: vi.fn(() => Promise.resolve()) }
    const fn = vi.fn(() => Promise.resolve('ok'))
    await refreshSources([list, fn])
    expect(list.reset).toHaveBeenCalledOnce()
    expect(fn).toHaveBeenCalledOnce()
  })

  it('một nguồn lỗi không chặn nguồn khác, vẫn xong', async () => {
    const ok = vi.fn(() => Promise.resolve())
    const r = await refreshSources([() => Promise.reject(new Error('mạng')), ok])
    expect(ok).toHaveBeenCalledOnce()
    expect(r.map((x) => x.status)).toEqual(['rejected', 'fulfilled'])
  })

  it('không có nguồn: xong ngay', async () => {
    await expect(refreshSources([])).resolves.toEqual([])
  })
})
