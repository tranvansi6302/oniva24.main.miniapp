import { createEffect, createSignal, on, Show } from 'solid-js'
import { defaultImage } from '@/core/icons/config-icons'
import '@/shared/ui/SkelImg.css'

/**
 * Ảnh có khung chờ, đổi ảnh không chớp:
 * - Ảnh lỗi → ảnh mặc định `DEMO_DEFAULT_NO_ICON`.
 * - Luôn chiếm đúng chỗ (kích thước theo `class` + `width`/`height`); chưa có ảnh / đang tải / lỗi thì chỉ hiện skeleton, không bao giờ hiện biểu tượng "ảnh hỏng".
 * - Ảnh có sẵn trong máy (blob URL) hiện luôn, không qua skeleton.
 * - Đổi `src` (server đổi nội dung ảnh): giữ ảnh cũ trên màn, tải + giải mã ảnh mới ở nền rồi mới thay một lần, không qua khung trống.
 */
const preload = (url: string): Promise<boolean> => {
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  return (img.decode ? img.decode() : new Promise<void>((ok, bad) => ((img.onload = () => ok()), (img.onerror = bad)))).then(
    () => true,
    () => false,
  )
}

export default function SkelImg(p: { src?: string | null; class?: string; alt?: string; width?: number; height?: number; eager?: boolean }) {
  // `shown`: URL đang vẽ trên màn (chỉ đổi sang URL mới sau khi ảnh mới đã giải mã xong)
  const [shown, setShown] = createSignal<string>(p.src ?? '')
  const [failed, setFailed] = createSignal(false)
  let latest = ''
  createEffect(
    on(
      () => p.src ?? '',
      (src) => {
        latest = src
        if (src === shown()) return
        if (!src) return setShown('')
        setFailed(false)
        // chưa có ảnh nào: vẽ ngay; đang có ảnh cũ thì chờ ảnh mới sẵn sàng rồi mới thay
        if (!shown()) return setShown(src)
        void preload(src).then((ok) => {
          if (latest !== src) return // đã có URL mới hơn
          if (ok) setShown(src)
          else onFail()
        })
      },
    ),
  )
  // ảnh lỗi (URL hỏng, file không tải được): thay bằng ảnh mặc định DEMO_DEFAULT_NO_ICON; mặc định cũng lỗi / chưa có thì chỉ còn skeleton
  const onFail = () => {
    const fb = defaultImage()
    if (fb && shown() !== fb) {
      latest = fb
      setShown(fb)
    } else setFailed(true)
  }
  const ratio = () => (p.width && p.height ? `${p.width} / ${p.height}` : undefined)
  const [ready, setReady] = createSignal(false)
  return (
    <Show
      when={shown() && !failed()}
      fallback={<span class={`${p.class ?? ''} skel-img is-loading`} style={{ display: 'block', 'aspect-ratio': ratio() }} aria-hidden="true" />}
    >
      <img
        class={`${p.class ?? ''} skel-img`}
        classList={{ 'is-loading': !ready() && !shown().startsWith('blob:') }}
        src={shown()}
        alt={p.alt ?? ''}
        width={p.width}
        height={p.height}
        loading={p.eager ? 'eager' : undefined}
        decoding="async"
        draggable={false}
        onLoad={() => setReady(true)}
        onError={onFail}
      />
    </Show>
  )
}
