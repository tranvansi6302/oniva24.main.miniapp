import { For, type JSX } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import { bannerImage } from '@/features/market/banner'
import FoodCard from '@/shared/market/FoodCard'
import type { MarketItem } from '@/shared/market/types'
import Img from '@/shared/ui/Img'
import SectionHead from '@/shared/ui/SectionHead'

/** Khối đầu (loại món truyền vào + banner, liền header) và hàng quán nổi bật. */
export default function FoodHome(p: { picks: MarketItem[]; onAll: () => void; children: JSX.Element }) {
  return (
    <>
      <section class="food-block">
        {p.children}
        <button type="button" class="food-banner" aria-label={t('MARKET_FOOD_ORDER_NOW_M')} onClick={() => p.onAll()}>
          <Img class="market-banner" src={bannerImage('FOOD')} alt="" />
        </button>
      </section>
      <section class="food-block is-flush">
        <SectionHead title={t('MARKET_FOOD_WINTER_M')} subtitle={t('MARKET_FOOD_WINTER_SUB_M')} action={t('HOME_SEE_ALL_M')} arrow onAction={() => p.onAll()} />
        <div class="food-row">
          <For each={p.picks}>{(item) => <FoodCard item={item} wide />}</For>
        </div>
      </section>
    </>
  )
}
