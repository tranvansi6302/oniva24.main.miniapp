import { Show, type JSX } from 'solid-js'

/** Một khối trắng của form đặt lịch: tiêu đề, phần bên phải (nút Sửa…) rồi nội dung. */
export default function BookingBlock(p: { title: string; right?: JSX.Element; children: JSX.Element }) {
  return (
    <section class="booking-block">
      <Show when={p.title}>
        <div class="booking-block-head">
          <h2 class="booking-block-title">{p.title}</h2>
          {p.right}
        </div>
      </Show>
      {p.children}
    </section>
  )
}
