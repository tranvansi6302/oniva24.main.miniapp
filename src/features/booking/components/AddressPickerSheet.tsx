import { For, Match, Show, Switch } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Button from '@/shared/ui/Button'
import Icon from '@/shared/ui/Icon'
import LinkButton from '@/shared/ui/LinkButton'
import ListItem from '@/shared/ui/ListItem'
import ListSection from '@/shared/ui/ListSection'
import SkeletonList from '@/shared/ui/SkeletonList'
import { t } from '@/core/i18n/i18n'
import type { UserAddress } from '@/shared/addresses/types'

/** Sheet chọn địa chỉ thực hiện dịch vụ trong sổ địa chỉ; mỗi dòng có nút Sửa, đáy có nút Thêm địa chỉ mới. */
export default function AddressPickerSheet(p: {
  visible: boolean
  addresses?: UserAddress[]
  selectedId?: string
  onSelect: (id: string) => void
  onEdit: (address: UserAddress) => void
  onAdd: () => void
  onClose: () => void
}) {
  const subtitle = (a: UserAddress) => [a.name, a.isDefault ? t('BOOKING_DEFAULT_ADDRESS_M') : ''].filter(Boolean).join(' · ') || undefined

  return (
    <BottomSheet
      visible={p.visible}
      title={t('BOOKING_MY_ADDRESSES_M')}
      fitContent
      onClose={p.onClose}
      footer={
        <Button size="large" block icon="plus" onClick={() => p.onAdd()}>
          {t('BOOKING_ADD_ADDRESS_M')}
        </Button>
      }
    >
      <div class="booking-sheet">
        <p class="booking-sheet-hint">{t('BOOKING_PICK_ADDRESS_M')}</p>
        <Switch fallback={<SkeletonList rows={3} />}>
          <Match when={p.addresses?.length === 0}>
            <p class="booking-sheet-empty">{t('BOOKING_NO_ADDRESSES_M')}</p>
          </Match>
          <Match when={p.addresses}>
            {(list) => (
              <ListSection>
                <For each={list()}>
                  {(a) => (
                    <ListItem
                      label={a.fullText}
                      subtitle={subtitle(a)}
                      leading={
                        <span class="booking-icon" classList={{ 'is-success': a.id === p.selectedId }}>
                          <Icon name="map-pin" size={18} color="currentColor" />
                        </span>
                      }
                      right={
                        <span class="booking-address-actions">
                          <Show when={a.id === p.selectedId}>
                            <span class="booking-check">
                              <Icon name="check-circle" size={18} color="currentColor" />
                            </span>
                          </Show>
                          <LinkButton
                            onClick={(e) => {
                              e.stopPropagation()
                              p.onEdit(a)
                            }}
                          >
                            {t('BOOKING_EDIT_ADDRESS_M')}
                          </LinkButton>
                        </span>
                      }
                      onClick={() => p.onSelect(a.id)}
                    />
                  )}
                </For>
              </ListSection>
            )}
          </Match>
        </Switch>
      </div>
    </BottomSheet>
  )
}
