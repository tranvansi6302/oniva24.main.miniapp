import { createEffect, createSignal, onCleanup, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { onBackPress } from 'oniva-design/core'
import { overlayLoadingActive, overlayLoadingLabel } from '@/core/loading/overlay-loading'
import { t } from '@/core/i18n/i18n'
import './loading-overlay.css'

/** Đã hiện thì giữ ít nhất bấy lâu: không loé lên rồi tắt ngay. */
const MIN_VISIBLE = 400

/**
 * Loading toàn màn khi handler gọi `withOverlayLoading`: lớp phủ tối mờ cả màn
 * chặn bấm, giữa màn là vòng xoay màu chính + chữ chung "Đang xử lý…", không thẻ, không bóng. Màu, kích thước: --app-loading-*.
 * Gắn một lần trong App. Chặn mọi thao tác và nút Back trong lúc chờ.
 */
export default function LoadingOverlay() {
  const [shown, setShown] = createSignal(false)
  let shownAt = 0
  // Giữ chữ của tác vụ cuối cho tới khi lớp phủ tắt hết MIN_VISIBLE.
  const [held, setHeld] = createSignal<string>()
  createEffect(() => {
    if (overlayLoadingActive()) setHeld(overlayLoadingLabel())
  })
  // chữ chung "Đang xử lý…" (chỉ luồng đặc biệt như Google mới truyền chữ riêng)
  const label = () => (overlayLoadingActive() ? overlayLoadingLabel() : held()) || t('COMMON_PROCESSING_M')

  createEffect(() => {
    if (overlayLoadingActive() || shown()) onCleanup(onBackPress(() => true))
  })

  createEffect(() => {
    if (overlayLoadingActive()) {
      // hiện ngay: thêm / sửa / xoá nhanh mấy cũng thấy đang xử lý
      if (shown()) return
      shownAt = Date.now()
      setShown(true)
    } else if (shown()) {
      const timer = setTimeout(() => setShown(false), Math.max(0, MIN_VISIBLE - (Date.now() - shownAt)))
      onCleanup(() => clearTimeout(timer))
    }
  })

  return (
    <Show when={overlayLoadingActive() || shown()}>
      <Portal>
        <div class={`app-loading ${shown() ? 'is-shown' : ''}`} role="status" aria-busy="true" aria-live="polite">
          <Show when={shown()}>
            <div class="app-loading-body">
              <span class="app-loading-ring" aria-hidden="true" />
              <span class="app-loading-label">{label()}</span>
            </div>
          </Show>
        </div>
      </Portal>
    </Show>
  )
}
