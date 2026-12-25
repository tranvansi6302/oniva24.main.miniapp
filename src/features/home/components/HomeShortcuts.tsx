import { For } from 'solid-js'
import { useStack } from 'oniva-design'
import { routes } from '@/app/routes'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'

/** Ba loại đặt nhanh đứng riêng ở đầu trang chủ. */
const QUICK = [
  { id: 'ride', key: 'HOME_QUICK_RIDE_M', image: img('HOME_QUICK_RIDE_ICON_M'), open: () => routes.trip('ride') },
  { id: 'box', key: 'HOME_QUICK_DELIVERY_M', image: img('HOME_QUICK_DELIVERY_ICON_M'), open: () => routes.trip('delivery') },
  { id: 'food', key: 'HOME_QUICK_FOOD_M', image: img('HOME_QUICK_FOOD_ICON_M'), open: () => routes.marketList('food') },
]

/** Lối vào các mảng khác, theo thứ tự ưu tiên. */
const MENU = [
  { key: 'HOME_MENU_ADS_M', image: img('HOME_TITLE_ADS_M'), open: () => routes.marketList('ads') },
  { key: 'HOME_MENU_OCOP_M', image: img('HOME_MENU_OCOP_ICON_M'), open: () => routes.marketList('ocop') },
  { key: 'HOME_MENU_STAY_M', image: img('HOME_MENU_STAY_ICON_M'), open: () => routes.marketList('stay') },
  { key: 'HOME_MENU_JOB_M', image: img('HOME_MENU_JOB_ICON_M'), open: () => routes.marketList('job') },
]

function QuickTile(p: { item: (typeof QUICK)[number] }) {
  const link = useStack().link(() => p.item.open())
  return (
    <button type="button" class={`home-quick-tile is-${p.item.id}`} onPointerDown={link.onPressStart} onClick={link.onClick}>
      <span class="home-quick-label">{t(p.item.key)}</span>
      <img class="home-quick-art" src={p.item.image} alt="" draggable={false} />
    </button>
  )
}

function MenuItem(p: { item: (typeof MENU)[number] }) {
  const link = useStack().link(() => p.item.open())
  return (
    <button type="button" class="home-menu-item" onPointerDown={link.onPressStart} onClick={link.onClick}>
      <img class="home-menu-art" src={p.item.image} alt="" draggable={false} />
      <span class="home-menu-label">{t(p.item.key)}</span>
    </button>
  )
}

/** Đặt xe / giao hàng / giao đồ ăn là ba thẻ nền nhạt, rồi một hàng lối vào các mảng. */
export default function HomeShortcuts() {
  return (
    <>
      <div class="home-quick">
        <For each={QUICK}>{(item) => <QuickTile item={item} />}</For>
      </div>
      <div class="home-menu">
        <For each={MENU}>{(item) => <MenuItem item={item} />}</For>
      </div>
    </>
  )
}
