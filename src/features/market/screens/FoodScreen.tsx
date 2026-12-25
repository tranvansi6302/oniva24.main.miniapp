import { createSignal, For } from 'solid-js'
import { useStack } from 'oniva-design'
import ChevronDown from 'lucide-solid/icons/chevron-down'
import MapPin from 'lucide-solid/icons/map-pin'
import Search from 'lucide-solid/icons/search'
import { routes } from '@/app/routes'
import { img, type ImageKey } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import FoodCard from '@/shared/market/FoodCard'
import FoodCategory from '@/features/market/components/FoodCategory'
import FoodHome from '@/features/market/components/FoodHome'
import PlaceSheet from '@/features/market/components/PlaceSheet'
import { FOOD_CATEGORIES, listMarket } from '@/shared/market/data'
import { deliveryPlace, setDeliveryPlace } from '@/shared/market/location'
import Icon from '@/shared/ui/Icon'
import MiniHeader from '@/shared/ui/MiniHeader'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import '@/features/market/market.css'

/** Icon của từng loại món, khớp tên trong `FOOD_CATEGORIES`. */
const CATEGORY_ICONS: Record<string, ImageKey> = {
  'Trà sữa': 'MARKET_FOODCAT_MILKTEA_M',
  'Đồ ăn nhanh': 'MARKET_FOODCAT_FASTFOOD_M',
  Cơm: 'MARKET_FOODCAT_RICE_M',
  'Ăn vặt': 'MARKET_FOODCAT_SNACK_M',
  'Bún & Phở': 'MARKET_FOODCAT_NOODLE_M',
  'Cà phê': 'MARKET_FOODCAT_COFFEE_M',
  'Bánh mì': 'MARKET_FOODCAT_BREAD_M',
}

/** Hai hàng, mỗi hàng 4 ô: 7 loại món và ô "Tất cả". */
const SHOWN_CATEGORIES = FOOD_CATEGORIES.slice(0, 7)

/** Giao đồ ăn: đầu màn (giao đến + ô tìm), loại món, banner, quán nổi bật, danh sách quán. */
export default function FoodScreen() {
  const stack = useStack()
  const [picking, setPicking] = createSignal(false)
  const food = listMarket('food')
  const find = stack.link(() => routes.foodList('', true))
  const openAll = () => stack.push(routes.foodList())

  return (
    <div class="food market-screen">
      <ScreenHeader
        image={img('MARKET_HEADER_FOOD_M')}
        field={
          <button type="button" class="food-place" onClick={() => setPicking(true)}>
            <span class="food-place-label">{t('MARKET_FOOD_TO_M')}</span>
            <span class="food-place-line">
              <MapPin size={15} />
              <span class="food-place-name">{deliveryPlace().address}</span>
              <ChevronDown size={15} />
            </span>
          </button>
        }
      >
        <button type="button" class="food-search" onPointerDown={find.onPressStart} onClick={find.onClick}>
          <Search size={20} stroke-width={1.75} />
          {t('MARKET_SEARCH_FOOD_M')}
        </button>
      </ScreenHeader>

      <MiniHeader>
        <button type="button" class="app-screen-header-back" aria-label={t('COMMON_BACK_M')} onClick={() => stack.pop()}>
          <Icon name="chevron-left" size={22} color="currentColor" />
        </button>
        <button type="button" class="ui-mini-head-search ui-mini-head-grow" onPointerDown={find.onPressStart} onClick={find.onClick}>
          <Search size={18} />
          {t('MARKET_SEARCH_FOOD_M')}
        </button>
      </MiniHeader>

      <FoodHome picks={food.filter((x) => (x.rating ?? 0) >= 4.7)} onAll={openAll}>
        <div class="food-cats">
          <For each={SHOWN_CATEGORIES}>{(c) => <FoodCategory label={c.name} cat={c.name} image={img(CATEGORY_ICONS[c.name])} />}</For>
          <FoodCategory label={t('MARKET_FOOD_CAT_ALL_M')} cat="" image={img('MARKET_FOODCAT_ALL_M')} />
        </div>
      </FoodHome>

      <section class="food-block">
        <h2 class="food-title">{t('MARKET_FOOD_ALL_M')}</h2>
        <div class="food-list">
          <For each={food}>{(item) => <FoodCard item={item} />}</For>
        </div>
      </section>

      <PlaceSheet visible={picking()} onClose={() => setPicking(false)} onPick={setDeliveryPlace} />
    </div>
  )
}
