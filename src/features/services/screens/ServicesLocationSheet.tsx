import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import BottomSheet from '@/shared/ui/BottomSheet'
import Button from '@/shared/ui/Button'
import Icon from '@/shared/ui/Icon'
import Skeleton from '@/shared/ui/Skeleton'
// Giữ lại để khôi phục nếu cần dùng lại nút Lấy vị trí hiện tại + Select tỉnh/thành
// import LinkButton from '@/shared/ui/LinkButton'
// import Select from '@/shared/ui/Select'
import { t } from '@/core/i18n/i18n'
import { listProvinces, provincesKey, WARD_STALE_MS } from '@/shared/locations/api'
import '@/features/services/services.css'

/**
 * Chọn khu vực ở tab Dịch vụ: hiển thị trực tiếp danh sách "Tất cả khu vực (Toàn quốc)" + các Tỉnh / Thành phố.
 * Chọn tạm, bấm "Áp dụng bộ lọc" mới áp dụng (tỉnh rỗng = Toàn quốc).
 */
export default function ServicesLocationSheet(p: {
  visible: boolean
  provinceId: string
  locating: boolean
  onLocate: () => void
  onApply: (provinceId: string, provinceName: string) => void
  onClose: () => void
}) {
  const [draft, setDraft] = createSignal('')
  createEffect(
    on(
      () => p.visible,
      (open) => open && setDraft(p.provinceId),
    ),
  )

  const provinces = createQuery(
    () => p.visible && provincesKey(),
    () => listProvinces(),
    { staleMs: WARD_STALE_MS },
  )
  const options = createMemo(() => (provinces.data() ?? []).map((x) => ({ value: x.id, label: x.name })))

  const apply = () => p.onApply(draft(), options().find((x) => x.value === draft())?.label ?? '')

  return (
    <BottomSheet
      visible={p.visible}
      fitContent
      onClose={p.onClose}
      footer={
        <Button size="large" block color="var(--app-accent-strong)" onClick={apply}>
          {t('SERVICES_FILTER_APPLY_M')}
        </Button>
      }
    >
      <div class="services-location-list">
        {/*
        <Button variant="tinted" size="large" block icon="map-pin" color="var(--app-accent-strong)" disabled={p.locating} onClick={() => p.onLocate()}>
          {p.locating ? t('SERVICES_LOCATION_LOADING_M') : t('SERVICES_LOCATION_GET_M')}
        </Button>
        <div class="screen-section-head">
          <span class="screen-section-title">{t('SERVICES_FILTER_LOCATION_M')}</span>
          <Show when={draft()}>
            <LinkButton onClick={() => setDraft('')}>{t('SERVICES_LOCATION_CLEAR_M')}</LinkButton>
          </Show>
        </div>
        <Select
          label={t('SERVICES_PROVINCE_M')}
          placeholder={provinces.error() ? t('COMMON_ERROR_M') : t('SERVICES_PROVINCE_PLACEHOLDER_M')}
          title={t('SERVICES_PROVINCE_PLACEHOLDER_M')}
          mode="sheet"
          searchable
          options={options()}
          value={draft()}
          onChange={(v) => setDraft(String(v))}
        />
        */}
        <button type="button" class={`services-location-item ${draft() === '' ? 'is-active' : ''}`} onClick={() => setDraft('')}>
          <span class="services-location-item-label">{t('SERVICES_LOCATION_ALL_M')}</span>
          <Show when={draft() === ''}>
            <Icon name="check" size={18} color="var(--app-accent-strong)" />
          </Show>
        </button>

        <Show
          when={!provinces.loading() || options().length > 0}
          fallback={
            <div class="services-location-skeleton">
              <For each={[0, 1, 2, 3, 4]}>{() => <Skeleton height="44px" />}</For>
            </div>
          }
        >
          <For each={options()}>
            {(o) => (
              <button type="button" class={`services-location-item ${draft() === o.value ? 'is-active' : ''}`} onClick={() => setDraft(o.value)}>
                <span class="services-location-item-label">{o.label}</span>
                <Show when={draft() === o.value}>
                  <Icon name="check" size={18} color="var(--app-accent-strong)" />
                </Show>
              </button>
            )}
          </For>
        </Show>
      </div>
    </BottomSheet>
  )
}
