import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { prefersReducedMotion, useScreenActive } from 'oniva-design'
import { keepSideways } from '@/shared/gesture/keep-sideways'
import Img from './Img'
import Skeleton from './Skeleton'
import './Slideshow.css'

export type Slide = { id: string; image?: string; title?: string; onClick?: () => void }

/** Cuộn đứng yên bấy nhiêu ms coi như đã dừng (máy chưa có sự kiện scrollend). */
const SETTLE_MS = 140

/**
 * Slideshow ảnh ngang (banner trang chủ): vuốt bằng tay (scroll-snap gốc của trình duyệt, chạy trên GPU), chấm vị trí,
 * tự chuyển sau `interval` ms. Tự chuyển chỉ chạy khi màn đang hiển thị và người dùng không chạm; tắt khi máy bật "giảm chuyển động".
 *
 * Vòng lặp vô tận, không giật lùi: dải ảnh có thêm bản sao ảnh cuối ở đầu và ảnh đầu ở cuối
 * ([3] 1 2 3 [1]). Từ ảnh 3 sang tiếp là trượt tới bản sao [1] (vẫn đi tới), cuộn dừng thì nhảy tức thì
 * về ảnh 1 thật (hai ảnh giống hệt nên mắt không thấy). Vuốt lùi từ ảnh 1 cũng vậy với bản sao [3].
 *
 *   <Slideshow slides={banners().map((b) => ({ id: b.id, image: b.image, title: b.title }))} />
 */
export default function Slideshow(p: {
  slides: Slide[]
  interval?: number
  class?: string
  /** Hiện chữ (title) chồng lên ảnh; mặc định có. Tắt thì title vẫn dùng làm nhãn trợ năng. */
  showTitle?: boolean
  /** Đang chờ danh sách ảnh: hiện một ô skeleton đúng khung ảnh (2:1, bo góc) để nội dung bên dưới không nhảy khi ảnh về. */
  loading?: boolean
}) {
  let track!: HTMLDivElement
  const [index, setIndex] = createSignal(0) // ảnh thật đang hiện (0..n-1), cho chấm vị trí
  const [touching, setTouching] = createSignal(false)
  const active = useScreenActive()
  // Tự chuyển chỉ khi dải ảnh đang thật sự nhìn thấy, cửa sổ còn focus và không có ngón nào đang chạm trên màn: trượt
  // lập trình (scrollTo mượt) lúc đang cuộn trang / sau cử chỉ hệ thống (chụp màn hình 3-4 ngón) làm trình duyệt gắn cả cử chỉ vào khung
  const [inView, setInView] = createSignal(true)
  const [focused, setFocused] = createSignal(true)
  const [fingers, setFingers] = createSignal(0)

  const count = () => p.slides.length
  const loop = () => count() > 1
  // dải ảnh hiển thị: có bản sao hai đầu khi lặp. Bản sao là object mới để For coi là phần tử riêng
  const items = createMemo(() => {
    const s = p.slides
    return s.length > 1 ? [{ ...s[s.length - 1] }, ...s, { ...s[0] }] : s
  })
  const first = () => (loop() ? 1 : 0) // vị trí của ảnh 1 thật trong dải
  const realOf = (pos: number) => (loop() ? (pos - 1 + count()) % count() : pos)

  // vị trí hiện tại trong dải (tính cả bản sao), cập nhật khi cuộn
  let pos = 0
  const width = () => track.clientWidth
  /** Nhảy tức thì (không hiệu ứng) tới vị trí `i` trong dải. */
  const jump = (i: number) => {
    pos = i
    const w = width()
    if (w) track.scrollLeft = i * w
  }
  /** Cuộn đã dừng: đang ở bản sao thì nhảy về ảnh thật tương ứng. */
  const settle = () => {
    if (!loop() || touching()) return
    const w = width()
    if (!w) return
    const at = Math.round(track.scrollLeft / w)
    if (at === 0) jump(count())
    else if (at === count() + 1) jump(1)
  }

  let raf = 0
  let settleTimer = 0
  const hasScrollEnd = typeof window !== 'undefined' && 'onscrollend' in window
  const onScroll = () => {
    if (!hasScrollEnd) {
      clearTimeout(settleTimer)
      settleTimer = window.setTimeout(settle, SETTLE_MS)
    }
    if (raf) return
    raf = requestAnimationFrame(() => {
      raf = 0
      const w = width()
      if (!w) return
      pos = Math.round(track.scrollLeft / w)
      setIndex(realOf(pos))
    })
  }

  /** Sang ảnh kế tiếp, luôn đi tới (từ ảnh cuối trượt sang bản sao ảnh đầu). */
  const next = () => {
    const w = width()
    if (!w) return
    let at = Math.round(track.scrollLeft / w)
    // còn kẹt ở bản sao (chưa kịp nhảy) thì về ảnh thật trước rồi mới đi tiếp
    if (loop() && at >= count() + 1) {
      jump(1)
      at = 1
    }
    track.scrollTo({ left: (at + 1) * w, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  // Cử chỉ bị gián đoạn mà không có pointerup / pointercancel (vuốt nhiều ngón, iOS giành cử chỉ hệ thống, app bị ẩn):
  // vẫn trả cờ "đang chạm" để tự chuyển chạy lại và ảnh về đúng chỗ. Slideshow không chặn cuộn (không preventDefault):
  // cuộn ngang là cuộn gốc của trình duyệt, vuốt dọc trên ảnh vẫn cuộn trang (touch-action: pan-x pan-y).
  onMount(() => {
    const onHidden = () => document.visibilityState === 'hidden' && release()
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', onHidden)
    onCleanup(() => {
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', onHidden)
    })
  })

  onMount(() => {
    const io =
      typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((e) => setInView(e[e.length - 1]!.isIntersecting), { threshold: 0.5 }) : undefined
    io?.observe(track)
    const blur = () => setFocused(false)
    const focus = () => setFocused(true)
    const vis = () => setFocused(document.visibilityState !== 'hidden')
    // đếm ngón trên toàn màn (bắt ở window, không chặn gì); touchend / touchcancel luôn đặt lại đúng số ngón còn trên màn
    const touches = (e: TouchEvent) => {
      setFingers(e.touches.length)
      // chạm được tức là trang đang nhận cử chỉ: không giữ cờ mất focus nếu sự kiện focus không bao giờ về
      if (e.touches.length) setFocused(true)
    }
    window.addEventListener('blur', blur)
    window.addEventListener('focus', focus)
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('touchstart', touches, { passive: true, capture: true })
    window.addEventListener('touchend', touches, { passive: true, capture: true })
    window.addEventListener('touchcancel', touches, { passive: true, capture: true })
    onCleanup(() => {
      io?.disconnect()
      window.removeEventListener('blur', blur)
      window.removeEventListener('focus', focus)
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('touchstart', touches, { capture: true })
      window.removeEventListener('touchend', touches, { capture: true })
      window.removeEventListener('touchcancel', touches, { capture: true })
    })
  })

  onMount(() => {
    keepSideways(track)
    if (hasScrollEnd) track.addEventListener('scrollend', settle)
    // đổi kích thước (xoay máy, tab hiện ra lần đầu khi trước đó rộng 0): giữ đúng ảnh đang xem
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => jump(pos)) : undefined
    ro?.observe(track)
    onCleanup(() => {
      track.removeEventListener('scrollend', settle)
      ro?.disconnect()
    })
  })

  // danh sách ảnh đổi (ảnh mặc định → ảnh từ API): về ảnh 1 thật sau khi dải mới đã vẽ
  createEffect(() => {
    items()
    pos = first()
    setIndex(0)
    requestAnimationFrame(() => jump(pos))
  })

  createEffect(() => {
    if (!loop() || !active() || !inView() || !focused() || fingers() > 0 || touching() || prefersReducedMotion()) return
    const timer = setInterval(next, p.interval ?? 4000)
    onCleanup(() => clearInterval(timer))
  })
  onCleanup(() => {
    cancelAnimationFrame(raf)
    clearTimeout(settleTimer)
  })

  // Lưới an toàn: không có pointerup / pointercancel / touchend nào (vuốt 3-4 ngón bị hệ điều hành giành cử chỉ) thì cờ
  // "đang chạm" kẹt mãi: tự chuyển dừng, ảnh kẹt ở bản sao. Quá hạn này coi như đã nhả tay.
  const GUARD_MS = 6000
  let guard = 0
  const press = () => {
    // đang trượt tự chuyển / đang snap thì chặn lại ngay: chạm vào khung đang cuộn dở làm trình duyệt gắn cả cử chỉ vào
    // khung này (chỉ vuốt ngang được), vuốt dọc không còn chuyển lên trang
    if (!touching()) track.scrollTo({ left: track.scrollLeft, behavior: 'auto' })
    setTouching(true)
    clearTimeout(guard)
    guard = window.setTimeout(release, GUARD_MS)
  }
  const release = () => {
    clearTimeout(guard)
    if (!touching()) return
    setTouching(false)
    // thả tay khi cuộn đã dừng sẵn (không có scrollend nữa) thì tự về ảnh thật
    if (!hasScrollEnd) return
    requestAnimationFrame(settle)
  }

  // chạm tay: trình duyệt bắn pointercancel ngay khi bắt đầu cuộn dù ngón còn trên màn, coi là nhả tay thì ảnh bị
  // nhảy giữa chừng. Ngón tay để touchend / touchcancel lo.
  const releaseMouse = (e: PointerEvent) => e.pointerType !== 'touch' && release()

  return (
    <div class={`ui-slideshow ${p.class ?? ''}`}>
      <div
        ref={track}
        class="ui-slideshow-track"
        onScroll={onScroll}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={releaseMouse}
        onLostPointerCapture={releaseMouse}
        onTouchEnd={(e) => e.touches.length === 0 && release()}
        onTouchCancel={release}
      >
        <Show when={p.loading && !count()}>
          <span class="ui-slide" aria-hidden="true">
            <Skeleton class="ui-slide-skeleton" height="100%" radius="0" />
          </span>
        </Show>
        <For each={items()}>
          {(s, i) => (
            <button
              type="button"
              class="ui-slide"
              aria-label={s.title}
              aria-hidden={loop() && (i() === 0 || i() === count() + 1) ? 'true' : undefined}
              onClick={() => s.onClick?.()}
              tabIndex={s.onClick ? 0 : -1}
            >
              <Img src={s.image} class="ui-slide-img" alt={s.title} eager fallback={<span class="ui-slide-img is-empty" />} />
              <Show when={p.showTitle !== false && s.title}>
                <span class="ui-slide-title">{s.title}</span>
              </Show>
            </button>
          )}
        </For>
      </div>
      <Show when={loop()}>
        <div class="ui-slideshow-dots" aria-hidden="true">
          <For each={p.slides}>{(_, i) => <span class={`ui-slideshow-dot ${i() === index() ? 'is-active' : ''}`} />}</For>
        </div>
      </Show>
    </div>
  )
}
