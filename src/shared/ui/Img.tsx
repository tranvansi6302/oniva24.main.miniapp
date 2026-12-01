import { createEffect, createSignal, on, Show, type JSX } from 'solid-js'

/**
 * Ảnh của app theo URL.
 *
 *   <Img src={user.avatar} w={40} h={40} class="account-avatar" />
 *   <Img src={banner} eager />                     // ảnh đầu màn, tải ngay
 *   <Img src={url} fallback={<Icon name="image" />} />
 *
 * - Mặc định `loading="lazy"` + `decoding="async"`; `eager` cho ảnh thấy ngay khi mở màn.
 * - Chưa có URL / ảnh lỗi → `fallback` (mặc định không vẽ gì).
 */
export default function Img(p: {
  src?: string | null
  w?: number | 'auto'
  h?: number
  class?: string
  alt?: string
  eager?: boolean
  fallback?: JSX.Element
}) {
  const [failed, setFailed] = createSignal(false)
  createEffect(
    on(
      () => p.src,
      () => setFailed(false),
      { defer: true },
    ),
  )

  const size = (): JSX.CSSProperties | undefined =>
    p.w == null && p.h == null
      ? undefined
      : { width: p.w === 'auto' ? 'auto' : p.w != null ? `${p.w}px` : undefined, height: p.h != null ? `${p.h}px` : undefined, 'flex-shrink': 0 }

  return (
    <Show when={p.src && !failed()} fallback={p.fallback}>
      <img
        class={p.class}
        src={p.src!}
        alt={p.alt ?? ''}
        style={size()}
        loading={p.eager ? 'eager' : 'lazy'}
        fetchpriority={p.eager ? 'high' : undefined}
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
      />
    </Show>
  )
}
