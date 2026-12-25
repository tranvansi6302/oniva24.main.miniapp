import { For, Show } from 'solid-js'
import { hapticTick } from 'oniva-design/core'
import TabBarIcon from '@/app/shell/TabBarIcon'
import '@/app/shell/floating-tab-bar.css'

/** `raised`: nút tròn nổi trong chỗ khoét của thanh (tab Đặt lịch), không hiện chữ */
export type FloatingTab = { key: string; label: string; icon: string; raised?: boolean }

/**
 * Thanh tab dưới: nền trắng, viền mảnh phía trên; mỗi tab là icon ở trên, chữ luôn hiện ở dưới.
 * Tab đang chọn: icon tô đặc + chữ màu đỏ thương hiệu; tab chưa chọn: icon nét mảnh, chữ đậm nhạt.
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
  // thanh chỉ khoét khi nút nổi nằm đúng giữa
  const notch = () => p.tabs.length % 2 === 1 && !!p.tabs[(p.tabs.length - 1) / 2]?.raised
  return (
    <nav class="app-tabbar" classList={{ 'has-notch': notch() }} aria-label="Điều hướng chính">
      <Show when={notch()}>
        <div class="app-tabbar-bg" aria-hidden="true">
          <span class="app-tabbar-side is-left" />
          <span class="app-tabbar-notch">
            <svg width="148" height="34" viewBox="0 0 148 34">
              <path d="M0 0C26 0 34 3 43 12C52 24 61 31 74 31S96 24 105 12C114 3 122 0 148 0V34H0Z" />
            </svg>
          </span>
          <span class="app-tabbar-side is-right" />
        </div>
      </Show>
      {/* dải màu đỏ → cam cho icon tab đang chọn (CSS: fill: url(#app-tabbar-grad)) */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="app-tabbar-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="var(--app-primary)" />
            <stop offset="1" stop-color="var(--app-accent)" />
          </linearGradient>
        </defs>
      </svg>
      <div class="app-tabbar-pill">
        <For each={p.tabs}>
          {(tab) => (
            <button
              type="button"
              class="app-tabbar-item"
              classList={{ 'is-active': tab.key === p.current, 'is-raised': tab.raised }}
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
