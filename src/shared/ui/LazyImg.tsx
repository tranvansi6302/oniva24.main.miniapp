import { createSignal, onCleanup, onMount, Show, type JSX } from 'solid-js'
import Skeleton from './Skeleton'
import './LazyImg.css'

/** Số ảnh được tải cùng lúc: ảnh gốc của website nặng (tới ~3MB), tải dồn một lúc làm nghẽn mạng và giật khi cuộn. */
const MAX_PARALLEL = 3
/** Bắt đầu tải khi ảnh còn cách mép màn chừng này (thay cho loading="lazy" của trình duyệt, vốn tải trước tới 1–2 màn). */
const NEAR_MARGIN = '300px 0px'

let active = 0
const waiting: (() => void)[] = []
const pump = () => {
  while (active < MAX_PARALLEL && waiting.length) {
    active += 1
    waiting.shift()!()
  }
}
/** Xếp hàng một lượt tải; trả hàm rút khỏi hàng (khi ảnh bị bỏ trước lúc tới lượt). */
const enqueue = (start: () => void) => {
  waiting.push(start)
  pump()
  return () => {
    const i = waiting.indexOf(start)
    if (i >= 0) waiting.splice(i, 1)
  }
}
const release = () => {
  active -= 1
  pump()
}

/** Ảnh lớn hơn khung hiển thị quá tỷ lệ này mới thu nhỏ (ảnh vừa cỡ giữ nguyên, khỏi tốn công). */
const SHRINK_OVER = 1.5
/**
 * Thu ảnh gốc (website trường: tới ~3MB, vài nghìn px) về đúng cỡ khung × mật độ điểm ảnh (tối đa 2), vẽ vào canvas
 * `bitmaprenderer` (chuyển bitmap, không chép). Thẻ <img> gốc bỏ đi nên bản giải mã cỡ lớn được giải phóng: mỗi ảnh chỉ
 * còn vài trăm KB bộ nhớ thay cho hàng chục MB. Đây là thứ làm máy yếu giật / đơ khi lưới tin nhiều ảnh cùng nằm trong
 * bộ nhớ và trang được kéo qua lại lúc vuốt tab. Không hỗ trợ / lỗi: trả null, giữ <img> như cũ.
 */
const shrink = async (img: HTMLImageElement, w: number, h: number): Promise<HTMLCanvasElement | null> => {
  const nw = img.naturalWidth
  const nh = img.naturalHeight
  if (!nw || !nh || !w || !h || typeof createImageBitmap !== 'function') return null
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  // object-fit: cover, thu theo cạnh phải lấp đầy khung
  const scale = Math.max((w * dpr) / nw, (h * dpr) / nh)
  if (scale * SHRINK_OVER > 1) return null
  try {
    const bitmap = await createImageBitmap(img, {
      resizeWidth: Math.max(1, Math.round(nw * scale)),
      resizeHeight: Math.max(1, Math.round(nh * scale)),
      resizeQuality: 'medium',
    })
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('bitmaprenderer')
    if (!ctx) {
      bitmap.close()
      return null
    }
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    ctx.transferFromImageBitmap(bitmap)
    return canvas
  } catch {
    return null
  }
}

/**
 * Ảnh lấp đầy khung cha (object-fit: cover), tải lười và nhẹ:
 * - Chỉ tải khi gần vào màn (IntersectionObserver), tối đa MAX_PARALLEL ảnh cùng lúc, theo thứ tự tới màn.
 * - Đang chờ / đang tải: khung skeleton nhấp nháy; tải xong thì hiện dần (tắt khi người dùng giảm chuyển động).
 * - Rời màn (cuộn qua, đổi tab) trước khi tải xong: huỷ lượt tải, nhường chỗ ảnh khác.
 * - Không có URL / ảnh lỗi: `fallback`.
 */
export default function LazyImg(p: { src?: string; alt?: string; class?: string; fallback?: JSX.Element }) {
  let box!: HTMLSpanElement
  const [src, setSrc] = createSignal<string>()
  const [state, setState] = createSignal<'wait' | 'loaded' | 'error'>('wait')
  const [small, setSmall] = createSignal<HTMLCanvasElement>()
  // cỡ khung lấy từ IntersectionObserver (không đọc layout riêng)
  let boxW = 0
  let boxH = 0
  let gone = false
  let started = false
  let settled = false
  const settle = (next: 'loaded' | 'error') => {
    setState(next)
    if (started && !settled) {
      settled = true
      release()
    }
  }

  onMount(() => {
    if (!p.src) return setState('error')
    let cancel: (() => void) | undefined
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)
        if (!hit) return
        boxW = hit.boundingClientRect.width
        boxH = hit.boundingClientRect.height
        io.disconnect()
        cancel = enqueue(() => {
          started = true
          setSrc(p.src)
        })
      },
      { rootMargin: NEAR_MARGIN },
    )
    io.observe(box)
    onCleanup(() => {
      gone = true
      io.disconnect()
      cancel?.()
      // gỡ thẻ <img> đang tải thì trình duyệt huỷ request; trả lượt cho ảnh khác
      if (started && !settled) {
        settled = true
        release()
      }
    })
  })

  return (
    <span ref={box} class={'ui-lazy-img ' + (p.class ?? '')} classList={{ 'is-loaded': state() === 'loaded' }}>
      <Show when={state() !== 'error'} fallback={p.fallback}>
        <Show when={state() !== 'loaded'}>
          <Skeleton class="ui-lazy-img-skel" height="100%" radius="0" />
        </Show>
        <Show
          when={small()}
          fallback={
            <Show when={src()}>
              <img
                class="ui-lazy-img-el"
                src={src()}
                alt={p.alt ?? ''}
                decoding="async"
                draggable={false}
                onLoad={(e) => {
                  const img = e.currentTarget
                  void shrink(img, boxW, boxH).then((c) => {
                    if (gone) return
                    if (c) {
                      c.className = 'ui-lazy-img-el'
                      c.setAttribute('role', 'img')
                      if (p.alt) c.setAttribute('aria-label', p.alt)
                      setSmall(c)
                    }
                    settle('loaded')
                  })
                }}
                onError={() => settle('error')}
              />
            </Show>
          }
        >
          {(c) => c()}
        </Show>
      </Show>
    </span>
  )
}
