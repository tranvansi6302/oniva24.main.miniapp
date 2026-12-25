import { Show, type JSX } from 'solid-js'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import './SectionHead.css'

/**
 * Đầu một section: tiêu đề (+ dòng phụ) bên trái, nút bên phải.
 * `icon`: ảnh nhỏ đứng trước tiêu đề (trang trí).
 * Mặc định là nút chữ (vd. "Xem tất cả"); arrow đổi thành nút tròn có mũi tên, action khi đó làm nhãn truy cập.
 */
export default function SectionHead(p: { title: string; icon?: string; subtitle?: JSX.Element; action?: string; arrow?: boolean; onAction?: () => void }) {
  return (
    <div class="ui-section-head">
      <div class="ui-section-head-text">
        <h2 class="ui-section-head-title">
          <Show when={p.icon}>
            <img class="ui-section-head-icon" src={p.icon} alt="" draggable={false} />
          </Show>
          {p.title}
        </h2>
        <Show when={p.subtitle}>
          <p class="ui-section-head-sub">{p.subtitle}</p>
        </Show>
      </div>
      <Show when={p.action}>
        <button
          type="button"
          class="ui-section-head-more"
          classList={{ 'is-arrow': p.arrow }}
          aria-label={p.arrow ? p.action : undefined}
          onClick={() => p.onAction?.()}
        >
          {p.arrow ? <ArrowRight size={18} /> : p.action}
        </button>
      </Show>
    </div>
  )
}
