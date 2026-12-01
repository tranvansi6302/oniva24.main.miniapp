import { createEffect, createRoot } from 'solid-js'

/**
 * Một nguồn dữ liệu của màn để kéo làm mới tải lại:
 * - kết quả `createQuery` (homebooking-kit/cache/query): gọi `refetch()`, chờ `loading()` về false
 * - kết quả `createPaged` (homebooking-kit/utils/paged): gọi `reset()` (tải lại từ trang 1)
 * - hàm bất kỳ (vd. `() => reloadPdf()`): gọi, có promise thì chờ
 */
export type RefreshSource = { refetch: () => void; loading: () => boolean } | { reset: () => Promise<unknown> } | (() => unknown)

/** Chờ tới khi `loading()` là false. */
const idle = (loading: () => boolean) =>
  new Promise<void>((resolve) =>
    createRoot((dispose) =>
      createEffect(() => {
        if (loading()) return
        dispose()
        resolve()
      }),
    ),
  )

const refreshOne = async (source: RefreshSource): Promise<unknown> => {
  if (typeof source === 'function') return source()
  if ('reset' in source) return source.reset()
  source.refetch()
  return idle(source.loading)
}

/** Tải lại cùng lúc mọi nguồn, xong khi nguồn cuối cùng xong (nguồn lỗi không chặn nguồn khác). */
export const refreshSources = (sources: readonly RefreshSource[]) => Promise.allSettled(sources.map(refreshOne))
