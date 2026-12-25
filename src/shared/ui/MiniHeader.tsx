import { createSignal, onCleanup, onMount, type JSX } from 'solid-js'
import './MiniHeader.css'

/**
 * Thanh gọn ghim trên đầu, chỉ hiện khi đã cuộn qua đầu trang: đặt vào đó phần cần giữ (ảnh + tên, ô tìm…), không có ảnh nền.
 * `after` là số px phải cuộn mới hiện.
 */
export default function MiniHeader(p: { after?: number; children: JSX.Element }) {
  let el!: HTMLDivElement
  const [shown, setShown] = createSignal(false)
  let scroller: HTMLElement | undefined
  // đang gõ trong thanh thì giữ nguyên: lọc làm danh sách ngắn lại, không được giấu mất ô đang gõ
  const update = () => setShown(!!scroller && (scroller.scrollTop > (p.after ?? 90) || el.contains(document.activeElement)))
  // scroll không nổi bọt: nghe ở pha bắt, chỉ lấy vùng cuộn đang chứa thanh này
  const onScroll = (e: Event) => {
    const target = e.target
    if (!(target instanceof HTMLElement) || !target.contains(el)) return
    scroller = target
    update()
  }
  onMount(() => document.addEventListener('scroll', onScroll, { capture: true, passive: true }))
  onCleanup(() => document.removeEventListener('scroll', onScroll, { capture: true }))

  return (
    <div ref={el} class="ui-mini-head" classList={{ 'is-shown': shown() }} onFocusOut={() => queueMicrotask(update)}>
      {p.children}
    </div>
  )
}
