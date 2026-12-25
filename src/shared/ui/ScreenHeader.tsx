import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { useStack } from 'oniva-design'
import Icon from '@/shared/ui/Icon'
import { t } from '@/core/i18n/i18n'
import './ScreenHeader.css'

type Props = {
  /** Tiêu đề hiển thị trên thanh đầu màn (bỏ trống = chỉ có nút quay lại). */
  title?: string
  /** Mô tả ngắn nằm ngay dưới tiêu đề (tuỳ chọn). */
  subtitle?: string
  /** Ô chiếm hết phần còn lại cạnh nút quay lại, thay tiêu đề (vd. ô tìm kiếm). */
  field?: JSX.Element
  /** Căn tiêu đề: mặc định `left` (sát nút back), `center` (căn giữa như màn Tin tức). */
  align?: 'left' | 'center'
  /** Nút / nội dung bên phải tiêu đề (tuỳ chọn). */
  right?: JSX.Element
  /** Thanh phụ dính liền bên dưới tiêu đề (ô tìm kiếm, bộ lọc…). */
  children?: JSX.Element
  /** Ghi đè hành động quay lại (mặc định `stack.pop()`). */
  onBack?: () => void
  class?: string
  /** `soft`: nền hồng chuyển nhẹ sang trắng. */
  tone?: 'soft'
  /** Ảnh nền kiểu đầu trang chủ: cao, mờ dần vào nền trắng, cuộn theo nội dung. */
  image?: string
}

/** Header chuẩn dùng chung (nút `<` + tiêu đề + mô tả tuỳ chọn + nút phải + thanh phụ bên dưới), dính sát mép trên màn hình. */
export default function ScreenHeader(p: Props) {
  const stack = useStack()
  const back = () => (p.onBack ? p.onBack() : stack.pop())

  return (
    <header
      class={`app-screen-header ${p.align === 'center' ? 'is-center' : ''} ${p.tone ? `is-${p.tone}` : ''} ${p.image ? 'is-hero' : ''} ${p.class ?? ''}`.trim()}
    >
      <Show when={p.image}>
        <img class="app-screen-header-bg" src={p.image} alt="" draggable={false} />
      </Show>
      <div class="app-screen-header-row">
        <button type="button" class="app-screen-header-back" aria-label={t('COMMON_BACK_M')} onClick={back}>
          <Icon name="chevron-left" size={22} color="currentColor" />
        </button>
        <Show when={p.field}>
          <div class="app-screen-header-field">{p.field}</div>
        </Show>
        <Show when={p.title}>
          <h1 class="app-screen-header-title">{p.title}</h1>
        </Show>
        <Show when={p.right} fallback={p.align === 'center' ? <span class="app-screen-header-spacer" aria-hidden="true" /> : undefined}>
          <div class="app-screen-header-right">{p.right}</div>
        </Show>
      </div>
      <Show when={p.subtitle}>
        <p class="app-screen-header-subtitle">{p.subtitle}</p>
      </Show>
      <Show when={p.children}>
        <div class="app-screen-header-extra">{p.children}</div>
      </Show>
    </header>
  )
}
