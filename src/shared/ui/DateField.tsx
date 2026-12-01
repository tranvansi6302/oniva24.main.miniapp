import { createSignal, Show } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Button from '@/shared/ui/Button'
import DatePicker from '@/shared/ui/DatePicker'
import Icon from '@/shared/ui/Icon'
import { formatDate } from 'homebooking-kit/utils/date'
import { t } from '@/core/i18n/i18n'
import './field.css'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Ô chọn ngày cùng kiểu với TextField / Select (nhãn trên, ô viền, lỗi đỏ dưới ô). Bấm → sheet có bánh xe ngày
 * tháng năm (DatePicker của homebooking-design), "Xong" mới ghi nhận, "Huỷ" hoặc kéo xuống thì giữ giá trị cũ.
 *
 *   <DateField label="Ngày sinh" value={form.dob} onChange={(v) => setForm('dob', v)} maxYear={2026} />
 *
 * `value` dạng YYYY-MM-DD (rỗng = chưa chọn), hiển thị dd/mm/yyyy.
 */
export default function DateField(p: {
  class?: string
  value: string
  label?: string
  placeholder?: string
  /** Tiêu đề sheet, mặc định là nhãn. */
  title?: string
  error?: string
  hint?: string
  disabled?: boolean
  minYear?: number
  maxYear?: number
  onChange?: (value: string) => void
}) {
  const [open, setOpen] = createSignal(false)
  const [draft, setDraft] = createSignal('')
  const show = () => {
    if (p.disabled) return
    setDraft(p.value || today())
    setOpen(true)
  }
  const done = () => {
    p.onChange?.(draft())
    setOpen(false)
  }
  return (
    <div class={`app-field app-date ${p.class ?? ''}`} classList={{ 'is-invalid': !!p.error, 'is-open': open(), 'is-disabled': p.disabled }}>
      <Show when={p.label}>
        <span class="app-date-label">{p.label}</span>
      </Show>
      <button type="button" class="app-date-box" data-homebooking-picker disabled={p.disabled} aria-haspopup="dialog" onClick={show}>
        <span class="app-date-text" classList={{ 'is-placeholder': !p.value }}>
          {p.value ? formatDate(p.value) : (p.placeholder ?? t('common.pickDate'))}
        </span>
        <Icon name="calendar" size={20} color="currentColor" />
      </button>
      <Show when={p.error || p.hint}>
        <span class="app-date-message">{p.error || p.hint}</span>
      </Show>
      <BottomSheet visible={open()} title={p.title ?? p.label} fitContent onClose={() => setOpen(false)}>
        <div class="app-date-sheet">
          <DatePicker value={draft()} minYear={p.minYear} maxYear={p.maxYear} onChange={setDraft} />
          <div class="app-actions">
            <Button size="large" variant="gray" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button size="large" onClick={done}>
              {t('common.done')}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  )
}
