import { createEffect, createSignal, For, on } from 'solid-js'
import Chip from '@/shared/ui/Chip'
import FormSheet from '@/shared/ui/FormSheet'
import { t } from '@/core/i18n/i18n'
import type { PartnerServiceSort } from '@/features/partner/types'
import '@/features/partner/partner.css'

const OPTIONS: { value: PartnerServiceSort; key: string }[] = [
  { value: 'default', key: 'PARTNER_SORT_DEFAULT_M' },
  { value: 'priceAsc', key: 'PARTNER_PRICE_ASC_M' },
  { value: 'priceDesc', key: 'PARTNER_PRICE_DESC_M' },
]

/** Sheet "Bộ lọc" của danh sách dịch vụ đối tác: xếp theo giá. Chọn tạm, chỉ áp dụng khi bấm "Áp dụng". */
export default function PartnerServiceSortSheet(p: {
  visible: boolean
  value: PartnerServiceSort
  onClose: () => void
  onApply: (v: PartnerServiceSort) => void
}) {
  const [sort, setSort] = createSignal<PartnerServiceSort>('default')
  createEffect(
    on(
      () => p.visible,
      (open) => open && setSort(p.value),
    ),
  )
  const apply = () => {
    p.onApply(sort())
    p.onClose()
  }
  return (
    <FormSheet visible={p.visible} title={t('PARTNER_FILTER_TITLE_M')} cancelText="" submitText={t('PARTNER_APPLY_M')} onClose={p.onClose} onSubmit={apply}>
      <div class="partner-filter-group">
        <span class="partner-filter-label">{t('PARTNER_FILTER_PRICE_M')}</span>
        <div class="partner-filter-chips">
          <For each={OPTIONS}>
            {(o) => (
              <Chip on={sort() === o.value} onClick={() => setSort(o.value)}>
                {t(o.key)}
              </Chip>
            )}
          </For>
        </div>
      </div>
    </FormSheet>
  )
}
