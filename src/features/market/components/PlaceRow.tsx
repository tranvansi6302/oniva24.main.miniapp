import Bus from 'lucide-solid/icons/bus'
import House from 'lucide-solid/icons/house'
import Store from 'lucide-solid/icons/store'
import { Dynamic } from 'solid-js/web'
import type { Place } from '@/shared/market/location'

/** Icon theo loại địa điểm: nhà, chợ, bến xe. */
const ICONS = { home: House, market: Store, station: Bus }

/** Một địa điểm: icon tròn theo loại, tên đậm vừa, địa chỉ một dòng. */
export default function PlaceRow(p: { place: Place; onPick: (place: Place) => void }) {
  return (
    <button type="button" class="market-place" onClick={() => p.onPick(p.place)}>
      <span class="market-place-icon">
        <Dynamic component={ICONS[p.place.kind]} size={18} />
      </span>
      <span class="market-row-body">
        <span class="market-row-title market-place-name">{p.place.name}</span>
        <span class="market-place-address">{p.place.address}</span>
      </span>
    </button>
  )
}
