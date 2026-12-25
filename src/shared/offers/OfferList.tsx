import { createSignal, For, type JSX } from 'solid-js'
import type { Offer } from '@/shared/offers/data'
import OfferSheet from '@/shared/offers/OfferSheet'
import OfferTicket from '@/shared/offers/OfferTicket'
import { isOfferSaved } from '@/shared/offers/saved'

/** Danh sách phiếu ưu đãi; bấm một phiếu mở sheet chi tiết. */
export default function OfferList(p: { offers: Offer[]; showCode?: boolean; empty?: JSX.Element }) {
  const [selected, setSelected] = createSignal<Offer>()
  return (
    <>
      <div class="ui-voucher-list">
        <For each={p.offers} fallback={p.empty}>
          {(o) => <OfferTicket offer={o} showCode={p.showCode} saved={isOfferSaved(o.code)} onPress={() => setSelected(o)} />}
        </For>
      </div>
      <OfferSheet offer={selected()} onClose={() => setSelected(undefined)} />
    </>
  )
}
