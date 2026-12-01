import { For, type JSX } from 'solid-js'
import { hapticTick } from 'homebooking-design/core'
import TabBarIcon from '@/app/shell/TabBarIcon'
import '@/app/shell/floating-tab-bar.css'

export type FloatingTab = { key: string; label: string; icon: string }

/**
 * Thanh tab dưới dạng viên nổi: nền trắng bo tròn, viền mảnh, cách mép dưới.
 * Tab đang chọn: một viên nền nhạt trượt tới tab được chọn (chỉ đổi transform, chạy trên GPU), icon tô đặc + chữ màu đỏ thương hiệu.
 * Tab chưa chọn: icon nét mảnh, chữ xám.
 * Dùng làm `bar` của TabBarView (thay TabBar mặc định).
 */
export default function FloatingTabBar(p: {
  tabs: FloatingTab[]
  current: string
  onPrepare: (key: string) => void
  onSelect: (key: string) => void
  onReselect: (key: string) => void
}) {
  const tap = (key: string) => {
    if (key === p.current) return p.onReselect(key)
    hapticTick()
    p.onSelect(key)
  }
  // vị trí viên chọn: số tab + thứ tự tab đang chọn, CSS tính transform từ hai biến này
  const pillStyle = (): JSX.CSSProperties => ({
    '--app-tabbar-count': String(p.tabs.length),
    '--app-tabbar-index': String(
      Math.max(
        0,
        p.tabs.findIndex((x) => x.key === p.current),
      ),
    ),
  })
  return (
    <nav class="app-tabbar" aria-label="Điều hướng chính">
      <div class="app-tabbar-pill" style={pillStyle()}>
        <span class="app-tabbar-indicator" aria-hidden="true" />
        <For each={p.tabs}>
          {(tab) => (
            <button
              type="button"
              class="app-tabbar-item"
              classList={{ 'is-active': tab.key === p.current }}
              aria-current={tab.key === p.current ? 'page' : undefined}
              onPointerDown={() => p.onPrepare(tab.key)}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) p.onPrepare(tab.key)
              }}
              onClick={() => tap(tab.key)}
            >
              <TabBarIcon name={tab.icon} active={tab.key === p.current} />
              <span class="app-tabbar-label">{tab.label}</span>
            </button>
          )}
        </For>
      </div>
    </nav>
  )
}
