import { createEffect, createSignal, For, on } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Button from '@/shared/ui/Button'
import Chip from '@/shared/ui/Chip'
import { t } from '@/core/i18n/i18n'
import type { SearchSort } from '@/features/services/types'
import '@/features/services/services.css'

const OPTIONS: { value: SearchSort; key: string }[] = [
  { value: 'default', key: 'SERVICES_FILTER_SORT_DEFAULT_M' },
  { value: 'nameAsc', key: 'SERVICES_FILTER_SORT_NAME_ASC_M' },
  { value: 'nameDesc', key: 'SERVICES_FILTER_SORT_NAME_DESC_M' },
]

/** Bộ lọc kết quả tìm kiếm: chọn cách xếp (chọn tạm, Áp dụng mới đổi); Xoá bộ lọc về mặc định. */
export default function SearchSortSheet(p: { visible: boolean; value: SearchSort; onApply: (sort: SearchSort) => void; onClose: () => void }) {
  const [draft, setDraft] = createSignal<SearchSort>('default')
  createEffect(
    on(
      () => p.visible,
      (open) => open && setDraft(p.value),
    ),
  )

  return (
    <BottomSheet
      visible={p.visible}
      title={t('SERVICES_FILTER_TITLE_M')}
      fitContent
      onClose={p.onClose}
      footer={
        <>
          <Button size="large" variant="gray" onClick={() => p.onApply('default')}>
            {t('SERVICES_FILTER_CLEAR_M')}
          </Button>
          <Button size="large" color="var(--app-accent-strong)" onClick={() => p.onApply(draft())}>
            {t('SERVICES_FILTER_APPLY_M')}
          </Button>
        </>
      }
    >
      <div class="services-sort-sheet">
        <span class="screen-section-title">{t('SERVICES_FILTER_SORT_M')}</span>
        <div class="services-sort-options">
          <For each={OPTIONS}>
            {(o) => (
              <Chip on={draft() === o.value} onClick={() => setDraft(o.value)}>
                {t(o.key)}
              </Chip>
            )}
          </For>
        </div>
      </div>
    </BottomSheet>
  )
}
