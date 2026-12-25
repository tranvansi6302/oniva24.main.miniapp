import { For } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import PlaceRow from '@/features/market/components/PlaceRow'
import { NEARBY_PLACES, SAVED_PLACES, type Place } from '@/shared/market/location'
import BottomSheet from '@/shared/ui/BottomSheet'

/** Chọn địa điểm đã lưu hoặc gần bạn (thay cho bản đồ khi chưa có). */
export default function PlaceSheet(p: { visible: boolean; onClose: () => void; onPick: (place: Place) => void }) {
  const pick = (place: Place) => {
    p.onPick(place)
    p.onClose()
  }
  return (
    <BottomSheet visible={p.visible} title={t('MARKET_PLACE_PICK_M')} fitContent onClose={p.onClose}>
      <div class="market-places">
        <For each={SAVED_PLACES}>{(place) => <PlaceRow place={place} onPick={pick} />}</For>
        <For each={NEARBY_PLACES}>{(place) => <PlaceRow place={place} onPick={pick} />}</For>
      </div>
    </BottomSheet>
  )
}
