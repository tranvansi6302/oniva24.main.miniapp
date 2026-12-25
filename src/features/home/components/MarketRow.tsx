import { For } from 'solid-js'
import { listMarket } from '@/shared/market/data'
import FoodCard from '@/shared/market/FoodCard'
import MarketCard from '@/shared/market/MarketCard'
import type { MarketKind } from '@/shared/market/types'

/** Hàng card cuộn ngang của một mảng (rao vặt, OCOP, lưu trú, việc làm); đồ ăn dùng thẻ như màn đồ ăn. */
export default function MarketRow(p: { kind: MarketKind; wide?: boolean }) {
  return (
    <div class="home-hs">
      <For each={listMarket(p.kind)}>
        {(item) =>
          p.kind === 'food' ? <FoodCard item={item} wide /> : <MarketCard class={p.wide ? 'home-hs-card is-wide' : 'home-hs-card'} item={item} wide={p.wide} />
        }
      </For>
    </div>
  )
}
