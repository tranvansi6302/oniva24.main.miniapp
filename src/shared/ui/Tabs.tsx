import { For, Show, splitProps, type ComponentProps } from 'solid-js'
import { Tabs as HomeBookingTabs } from 'homebooking-design'
import './Tabs.css'

/**
 * Thanh tab của app: homebooking-design `Tabs` (giữ nguyên prop) thêm kiểu `look`.
 * - `segmented`: rãnh xám bo tròn, các tab rộng đều, một viên màu chính trượt dưới tab đang chọn, chữ trắng.
 *   Chỉ là thanh chọn (không có trang vuốt, bỏ qua `children` / `swipe`). Viên là một khung cắt (overflow hidden) chứa sẵn
 *   hàng chữ trắng; đổi tab thì khung dịch tới (translateX) còn hàng chữ bên trong dịch ngược lại đúng bằng chừng đó, nên chữ
 *   trắng luôn trùng chữ xám bên dưới và chỉ lộ trong viên, kể cả lúc đang trượt (không chớp mất chữ). Cả hai chỉ đổi
 *   `transform` bằng CSS transition: GPU chạy, không đo DOM, như vòng chọn ngày của Lịch công tác.
 * Không truyền `look` thì dùng nguyên kiểu của homebooking-design (`variant`).
 */
export type TabsLook = 'segmented'

type Props = ComponentProps<typeof HomeBookingTabs> & { look?: TabsLook }

export default function Tabs(p: Props) {
  const [own, rest] = splitProps(p, ['look', 'class', 'variant', 'color'])
  return (
    <Show when={own.look === 'segmented'} fallback={<HomeBookingTabs {...rest} variant={own.variant} color={own.color} class={own.class} />}>
      <div
        class={`ui-tabs-segmented ${own.class ?? ''}`}
        role="tablist"
        style={{
          '--ui-tabs-count': String(Math.max(p.items.length, 1)),
          '--ui-tabs-index': String(Math.max(p.value, 0)),
          ...(own.color ? { '--ui-tabs-color': own.color } : {}),
        }}
      >
        <For each={p.items}>
          {(item, i) => (
            <button
              type="button"
              role="tab"
              class="ui-tabs-tab"
              classList={{ 'is-active': i() === p.value }}
              aria-selected={i() === p.value}
              onClick={() => i() !== p.value && p.onChange?.(i())}
            >
              {item.label}
            </button>
          )}
        </For>
        {/* viên: khung cắt dịch tới tab đang chọn, hàng chữ trắng bên trong dịch ngược lại để đứng yên trùng chữ xám */}
        <div class="ui-tabs-pill" aria-hidden="true">
          <div class="ui-tabs-pill-row">
            <For each={p.items}>{(item) => <span class="ui-tabs-pill-label">{item.label}</span>}</For>
          </div>
        </div>
      </div>
    </Show>
  )
}
