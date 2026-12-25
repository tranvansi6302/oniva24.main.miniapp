import LocationPill from '@/shared/ui/LocationPill'
import SearchPill from '@/shared/ui/SearchPill'
import { t } from '@/core/i18n/i18n'
import { SHOW_LOCATION } from '@/features/services/constants'

/** Đầu màn Đặt dịch vụ (tiêu đề nằm ở thanh trên): ô tìm kiếm, nút khu vực đang tạm ẩn. */
export default function ExploreHeader(p: { location: string; onLocation: () => void }) {
  return (
    <div class="services-ex-head">
      <SearchPill placeholder={t('SERVICES_SEARCH_PLACEHOLDER_M')} />
      {SHOW_LOCATION ? <LocationPill label={p.location || t('SERVICES_LOCATION_PICK_M')} onPress={() => p.onLocation()} /> : undefined}
    </div>
  )
}
