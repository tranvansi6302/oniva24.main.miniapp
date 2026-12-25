import { createMemo, createSignal, For, Show } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Icon from '@/shared/ui/Icon'
import ListItem from '@/shared/ui/ListItem'
import ListSection from '@/shared/ui/ListSection'
import SearchBar from '@/shared/ui/SearchBar'
import { t } from '@/core/i18n/i18n'
import ServiceThumb from '@/features/booking/components/ServiceThumb'
import { searchServices } from '@/features/booking/services'
import type { BookingService } from '@/features/booking/types'

/** Sheet chọn dịch vụ trong danh mục đang chọn, có ô tìm theo tên / mô tả. */
export default function ServicePickerSheet(p: {
  visible: boolean
  items: BookingService[]
  selectedId?: string
  onSelect: (id: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = createSignal('')
  const shown = createMemo(() => searchServices(p.items, query()))
  const close = () => {
    setQuery('')
    p.onClose()
  }

  return (
    <BottomSheet visible={p.visible} title={t('BOOKING_SERVICE_LIST_TITLE_M')} detents={[0.75, 0.92]} onClose={close}>
      <div class="booking-sheet">
        <SearchBar value={query()} placeholder={t('BOOKING_SERVICE_SEARCH_M')} noCancel onInput={setQuery} />
        <Show when={shown().length} fallback={<p class="booking-sheet-empty">{t('BOOKING_SERVICE_NOT_FOUND_M')}</p>}>
          <ListSection>
            <For each={shown()}>
              {(x) => (
                <ListItem
                  label={x.name}
                  subtitle={x.description || undefined}
                  leading={<ServiceThumb src={x.image} alt={x.name} size="small" />}
                  right={
                    <Show when={x.id === p.selectedId}>
                      <span class="booking-check">
                        <Icon name="check-circle" size={18} color="currentColor" />
                      </span>
                    </Show>
                  }
                  onClick={() => {
                    p.onSelect(x.id)
                    close()
                  }}
                />
              )}
            </For>
          </ListSection>
        </Show>
      </div>
    </BottomSheet>
  )
}
