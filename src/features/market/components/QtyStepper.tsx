import { Show } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import IconButton from '@/shared/ui/IconButton'
import Minus from 'lucide-solid/icons/minus'
import Plus from 'lucide-solid/icons/plus'

/** Tăng giảm số lượng; `min` 0 thì ẩn nút trừ khi chưa chọn. */
export default function QtyStepper(p: { value: number; min?: number; onChange: (value: number) => void }) {
  const min = () => p.min ?? 0
  return (
    <span class="market-qty">
      <Show when={p.value > 0}>
        <IconButton variant="outline" aria-label={t('MARKET_QTY_LESS_M')} disabled={p.value <= min()} onClick={() => p.onChange(p.value - 1)}>
          <Minus size={16} />
        </IconButton>
        <span class="market-qty-value">{p.value}</span>
      </Show>
      <IconButton variant="fill" aria-label={t('MARKET_QTY_MORE_M')} onClick={() => p.onChange(p.value + 1)}>
        <Plus size={16} />
      </IconButton>
    </span>
  )
}
