import { createEffect, createRoot, createSignal, on } from 'solid-js'

const [revision, setRevision] = createRoot(() => createSignal(0))

/** Báo hồ sơ vừa đổi trên server (lưu hồ sơ, đổi email / SĐT). */
export const markProfileChanged = () => setRevision((n) => n + 1)

/**
 * Gọi `fn` mỗi lần hồ sơ đổi (dùng trong component, tự gỡ khi màn đóng). Các màn cùng refetch một key cache
 * nên chỉ có một request.
 */
export const onProfileChanged = (fn: () => void) => createEffect(on(revision, () => fn(), { defer: true }))
