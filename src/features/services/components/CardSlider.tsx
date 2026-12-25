import { createMemo, createSignal, For, onCleanup, Show, type JSX } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import { keepSideways } from '@/shared/gesture/keep-sideways'
import { CATEGORIES_PER_PAGE } from '@/features/services/constants'
import { chunk } from '@/features/services/display'
import '@/features/services/services.css'

/** Lưới thẻ chia trang 8 cái (2 cột × 4 hàng), vuốt ngang để xem hết (scroll-snap gốc), chấm vị trí bấm được. */
export default function CardSlider<T>(p: { items: T[]; children: (item: T) => JSX.Element }) {
  let track: HTMLDivElement | undefined
  const pages = createMemo(() => chunk(p.items, CATEGORIES_PER_PAGE))
  const [page, setPage] = createSignal(0)
  // bề rộng một trang lấy từ ResizeObserver: lúc cuộn chỉ đọc scrollLeft
  let width = 0
  let frame = 0

  const onScroll = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (track && width) setPage(Math.round(track.scrollLeft / width))
    })
  }
  const goTo = (i: number) => track?.scrollTo({ left: i * width, behavior: 'smooth' })

  const ro = new ResizeObserver((entries) => {
    width = entries[0]?.contentRect.width ?? 0
  })
  const attach = (el: HTMLDivElement) => {
    track = el
    ro.observe(el)
    keepSideways(el)
  }
  onCleanup(() => {
    ro.disconnect()
    cancelAnimationFrame(frame)
  })

  return (
    <>
      <div ref={attach} class="services-ex-slider" onScroll={onScroll}>
        <For each={pages()}>
          {(items) => (
            <div class="services-ex-categories">
              <For each={items}>{(item) => p.children(item)}</For>
            </div>
          )}
        </For>
      </div>
      <Show when={pages().length > 1}>
        <div class="services-dots">
          <For each={pages()}>
            {(_, i) => (
              <button
                type="button"
                class={`services-dot ${page() === i() ? 'is-active' : ''}`}
                aria-label={t('SERVICES_CATEGORIES_PAGE_M', { n: i() + 1 })}
                onClick={() => goTo(i())}
              />
            )}
          </For>
        </div>
      </Show>
    </>
  )
}
