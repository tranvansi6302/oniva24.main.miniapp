import { Show } from 'solid-js'
import Icon from '@/shared/ui/Icon'
import type { FaqItem as Faq } from '@/features/account/constants'
import '@/features/account/account.css'

/** Một câu hỏi FAQ dạng accordion: chạm tiêu đề để mở / đóng câu trả lời. */
export default function FaqItem(p: { item: Faq; open: boolean; onToggle: () => void }) {
  return (
    <div class="account-faq" classList={{ 'is-open': p.open }}>
      <button type="button" class="account-faq-head" aria-expanded={p.open} onClick={() => p.onToggle()}>
        <Icon name="help-circle" size={16} color="currentColor" />
        <span class="account-faq-question">{p.item.question}</span>
        <span class="account-faq-chevron">
          <Icon name="chevron-down" size={16} color="currentColor" />
        </span>
      </button>
      <Show when={p.open}>
        <p class="account-faq-answer">{p.item.answer}</p>
      </Show>
    </div>
  )
}
