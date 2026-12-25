import { onMount, Show } from 'solid-js'
import Icon from '@/shared/ui/Icon'
import { t } from '@/core/i18n/i18n'
import './SearchInput.css'

type Props = {
  value: string
  placeholder?: string
  autofocus?: boolean
  onInput: (value: string) => void
  /** Bo tròn hai đầu. */
  round?: boolean
  /** Nền trắng, viền mảnh (đặt trên nền màu). */
  white?: boolean
  /** Không khung, chữ lớn, như ô tìm trang chủ (đặt trên ảnh header). */
  bare?: boolean
  class?: string
  /** Chữ nút nằm cuối ô (vd. "Tìm kiếm"): bấm là đóng bàn phím. */
  action?: string
}

/** Ô tìm kiếm dùng chung kiểu chữ nhật bo góc nhẹ (khớp thiết kế v1): icon kính lúp trái, nút xoá nhanh phải. */
export default function SearchInput(p: Props) {
  let inputRef!: HTMLInputElement

  onMount(() => {
    if (p.autofocus) requestAnimationFrame(() => inputRef?.focus())
  })

  return (
    <div class={`app-search-input ${p.round ? 'is-round' : ''} ${p.white ? 'is-white' : ''} ${p.bare ? 'is-bare' : ''} ${p.class ?? ''}`.trim()}>
      <Icon name="search" size={p.bare ? 20 : 16} color={p.bare ? 'var(--app-text-sub)' : 'var(--app-placeholder)'} />
      <input
        ref={inputRef}
        type="search"
        class="app-search-input-el"
        value={p.value}
        placeholder={p.placeholder}
        enterkeyhint="search"
        onInput={(e) => p.onInput(e.currentTarget.value)}
      />
      <Show when={p.value.length > 0}>
        <button
          type="button"
          class="app-search-input-clear"
          aria-label={t('COMMON_CLEAR_M')}
          onClick={() => {
            p.onInput('')
            inputRef?.focus()
          }}
        >
          <Icon name="x" size={14} color="currentColor" />
        </button>
      </Show>
      <Show when={p.action}>
        <button type="button" class="app-search-input-action" onClick={() => inputRef?.blur()}>
          {p.action}
        </button>
      </Show>
    </div>
  )
}
