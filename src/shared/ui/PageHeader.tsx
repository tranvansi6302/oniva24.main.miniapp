import { Show, type JSX } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import Icon from '@/shared/ui/Icon'
import IconButton from '@/shared/ui/IconButton'
import './PageHeader.css'

/**
 * Đầu trang của các tab (Dịch vụ, Đặt lịch, Hoạt động, Tài khoản): tiêu đề (cùng cỡ header màn con), mô tả ngắn,
 * `right` là nút bên phải, `plain` bỏ nền chuyển màu, `big` là tiêu đề lớn đậm, `decor` là hoạ tiết nền, `onBack` thêm nút quay lại (màn push), `children` là phần dưới (ô tìm kiếm…).
 * Phủ lên vùng chừa thanh điều hướng của oniva-design nên tab phải khai báo `noTitle: true`.
 *   <PageHeader title={t('SERVICES_TITLE_M')} subtitle={t('SERVICES_SUBTITLE_M')}><SearchPill … /></PageHeader>
 */
export default function PageHeader(p: {
  title: string
  subtitle?: string
  right?: JSX.Element
  children?: JSX.Element
  plain?: boolean
  big?: boolean
  decor?: JSX.Element
  onBack?: () => void
  /** Tiêu đề xuống dòng riêng dưới hàng nút, đáy header lượn sóng. */
  wave?: boolean
}) {
  return (
    <header class="ui-page-h" classList={{ 'is-plain': p.plain, 'is-big': p.big, 'has-decor': !!p.decor, 'has-back': !!p.onBack, 'has-wave': p.wave }}>
      <Show when={p.decor}>
        <div class="ui-page-h-decor" aria-hidden="true">
          {p.decor}
        </div>
      </Show>
      <div class="ui-page-h-row">
        <Show when={p.onBack}>
          <IconButton variant="fill" class="ui-page-h-back" aria-label={t('COMMON_BACK_M')} onClick={() => p.onBack?.()}>
            <Icon name="chevron-left" size={22} color="currentColor" />
          </IconButton>
        </Show>
        <div class="ui-page-h-text">
          <h1 class="ui-page-h-title">{p.title}</h1>
          <Show when={p.subtitle}>
            <p class="ui-page-h-sub">{p.subtitle}</p>
          </Show>
        </div>
        {p.right}
      </div>
      {p.children}
      <Show when={p.wave}>
        <svg class="ui-page-h-wave" viewBox="0 0 390 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 26V8c70 22 130 18 200 6S330-6 390 10v16z" />
        </svg>
      </Show>
    </header>
  )
}
