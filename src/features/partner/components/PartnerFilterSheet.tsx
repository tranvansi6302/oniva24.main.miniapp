import { createEffect, createSignal, on } from 'solid-js'
import FormSheet from '@/shared/ui/FormSheet'
import RadioGroup from '@/shared/ui/RadioGroup'
import { t } from '@/core/i18n/i18n'
import '@/features/partner/partner.css'

/** Bộ lọc đã áp dụng của danh sách đối tác. */
export type PartnerFilter = {
  /** Xếp theo phạm vi nhận đơn: true = giảm dần (mặc định). */
  descending: boolean
}

/**
 * Sheet "Bộ lọc" của danh sách đối tác: thứ tự theo phạm vi nhận đơn.
 * Chọn tạm trong sheet, chỉ áp dụng khi bấm "Áp dụng"; đóng ngang thì bỏ.
 */
export default function PartnerFilterSheet(p: { visible: boolean; value: PartnerFilter; onClose: () => void; onApply: (v: PartnerFilter) => void }) {
  const [descending, setDescending] = createSignal(true)

  createEffect(
    on(
      () => p.visible,
      (open) => open && setDescending(p.value.descending),
    ),
  )

  const apply = () => {
    p.onApply({ descending: descending() })
    p.onClose()
  }

  return (
    <FormSheet visible={p.visible} title={t('PARTNER_FILTER_TITLE_M')} cancelText="" submitText={t('PARTNER_APPLY_M')} onClose={p.onClose} onSubmit={apply}>
      <div class="partner-filter-group">
        <span class="partner-filter-label">{t('PARTNER_SORT_TITLE_M')}</span>
        <RadioGroup
          options={[
            { value: 'desc', label: t('PARTNER_SORT_DESC_M') },
            { value: 'asc', label: t('PARTNER_SORT_ASC_M') },
          ]}
          value={descending() ? 'desc' : 'asc'}
          onChange={(v) => setDescending(v === 'desc')}
        />
      </div>
    </FormSheet>
  )
}
