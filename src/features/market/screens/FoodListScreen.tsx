import { createMemo, createSignal, For, untrack } from 'solid-js'
import CircleDollarSign from 'lucide-solid/icons/circle-dollar-sign'
import Navigation from 'lucide-solid/icons/navigation'
import Star from 'lucide-solid/icons/star'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import FoodCard from '@/shared/market/FoodCard'
import ListShell from '@/features/market/components/ListShell'
import { filterMarket, listMarket, sortFood, type FoodSort } from '@/shared/market/data'
import '@/features/market/market.css'

const SORTS = [
  { id: 'near', key: 'MARKET_FOOD_SORT_NEAR_M', icon: Navigation, art: 'MARKET_SORT_NEAR_ICON_M' },
  { id: 'rating', key: 'MARKET_FOOD_SORT_RATING_M', icon: Star, art: 'MARKET_SORT_RATING_ICON_M' },
  { id: 'price', key: 'MARKET_FOOD_SORT_PRICE_M', icon: CircleDollarSign, art: 'MARKET_SORT_PRICE_ICON_M' },
] as const

/** Danh sách quán của một loại món (rỗng = tất cả), sắp theo tab đang chọn. */
export default function FoodListScreen(p: { cat?: string; find?: boolean }) {
  const [keyword, setKeyword] = createSignal('')
  const [sort, setSort] = createSignal<FoodSort>('near')
  const cat = untrack(() => p.cat ?? '')
  const food = listMarket('food')
  const results = createMemo(() => sortFood(filterMarket(food, cat, keyword()), sort()))

  return (
    <ListShell
      hero={{ image: img('MARKET_HEADER_FOOD_M'), title: cat || t('MARKET_TITLE_FOOD_M') }}
      keyword={keyword()}
      onKeyword={setKeyword}
      placeholder={cat ? `${t('MARKET_FOOD_SEARCH_IN_M')} ${cat}` : t('MARKET_SEARCH_FOOD_M')}
      autofocus={p.find}
      tabs={SORTS.map((s) => ({ id: s.id, label: t(s.key), icon: s.icon, image: img(s.art) }))}
      tab={sort()}
      onTab={(id) => setSort(id as FoodSort)}
      empty={!results().length}
      heading={
        <span class="market-count">
          {results().length} {t('MARKET_FOOD_PLACES_M')}
        </span>
      }
    >
      <For each={results()}>{(item) => <FoodCard item={item} />}</For>
    </ListShell>
  )
}
