import { batch, createSignal } from 'solid-js'

const pending = new Map<symbol, string | undefined>()
const [active, setActive] = createSignal(false)
const [label, setLabel] = createSignal<string>()

/** Trạng thái lớp phủ chung; chỉ handler UI quyết định khi nào bật. */
export const overlayLoadingActive = active
export const overlayLoadingLabel = label

const syncState = () => {
  batch(() => {
    setActive(pending.size > 0)
    setLabel([...pending.values()].pop())
  })
}

/** Bọc trọn thao tác cần chờ; lỗi vẫn được trả về caller, tác vụ cuối cùng mới tắt lớp phủ. */
export async function withOverlayLoading<T>(work: () => T | PromiseLike<T>, text?: string): Promise<T> {
  const task = Symbol()
  pending.set(task, text)
  syncState()
  try {
    return await work()
  } finally {
    pending.delete(task)
    syncState()
  }
}
