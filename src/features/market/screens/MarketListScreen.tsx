import { createMemo, createSignal, For, Show, untrack } from 'solid-js'
import { bannerImage } from '@/features/market/banner'
import LayoutGrid from 'lucide-solid/icons/layout-grid'
import { img, type ImageKey } from '@/core/assets/image-map'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import ListHeading from '@/features/market/components/ListHeading'
import ListShell from '@/features/market/components/ListShell'
import FoodScreen from '@/features/market/screens/FoodScreen'
import { applyQuickFilter, filterMarket, listMarket, marketCategories, type QuickFilter } from '@/shared/market/data'
import MarketCard from '@/shared/market/MarketCard'
import { isMarketKind, type MarketKind } from '@/shared/market/types'
import Button from '@/shared/ui/Button'
import { ART_ICONS } from '@/shared/ui/art-icons'
import '@/features/market/market.css'

const HEADER_IMAGES = {
  ads: 'MARKET_HEADER_ADS_M',
  food: 'MARKET_HEADER_FOOD_M',
  ocop: 'MARKET_HEADER_OCOP_M',
  stay: 'MARKET_HEADER_STAY_M',
  job: 'MARKET_HEADER_JOB_M',
} as const

/** Banner riêng của mảng. */
const BANNERS = { ads: 'ADS', ocop: 'OCOP', stay: 'STAY', job: 'JOB' } as const

/** Ảnh icon cho tab nhóm (khoá '' là tab Tất cả), cắt từ lưới 12 ô; nhóm không có ảnh thì dùng icon vẽ. */
const TAB_IMAGES: Partial<Record<MarketKind, Record<string, ImageKey>>> = {
  // rao vặt không nằm trong lưới 12 ô: dùng ảnh icon danh mục dịch vụ sẵn có
  ads: {
    '': 'MARKET_TAB_OCOP_ALL_M',
    'Sửa chữa': 'MARKET_TAB_ADS_REPAIR_M',
    'Vận chuyển': 'MARKET_TAB_ADS_DELIVERY_M',
    'Làm đẹp': 'MARKET_TAB_ADS_BEAUTY_M',
  },
  ocop: { '': 'MARKET_TAB_OCOP_ALL_M', 'Đồ uống': 'MARKET_TAB_OCOP_DRINK_M', 'Thực phẩm': 'MARKET_TAB_OCOP_FOOD_M', 'Gia vị': 'HOME_MENU_OCOP_ICON_M' },
  stay: { '': 'MARKET_TAB_STAY_ALL_M', Homestay: 'HOME_MENU_STAY_ICON_M', 'Khách sạn': 'MARKET_TAB_STAY_HOTEL_M', Resort: 'MARKET_TAB_STAY_RESORT_M' },
  job: { '': 'MARKET_TAB_JOB_ALL_M', 'Giúp việc': 'MARKET_TAB_JOB_HOUSEWORK_M', 'Tài xế': 'MARKET_TAB_JOB_DRIVER_M', 'Kỹ thuật': 'HOME_MENU_JOB_ICON_M' },
}

const tabImage = (kind: MarketKind, cat: string) => {
  const key = TAB_IMAGES[kind]?.[cat]
  return key ? img(key) : undefined
}

/** Một mảng (rao vặt, OCOP, lưu trú, việc làm): tab nhóm dùng ảnh icon nếu có, không thì icon của mục đầu tiên trong nhóm. */
function CategoryList(p: { kind: MarketKind }) {
  const kind = untrack(() => p.kind)
  const items = listMarket(kind)
  const [keyword, setKeyword] = createSignal('')
  const [cat, setCat] = createSignal('')
  const [quick, setQuick] = createSignal<QuickFilter>('')
  const rows = createMemo(() => applyQuickFilter(filterMarket(items, cat(), keyword()), quick()))
  const tabs = () => [
    { id: '', label: t('MARKET_ALL_M'), icon: LayoutGrid, image: tabImage(kind, '') },
    ...marketCategories(kind).map((c) => ({ id: c, label: c, icon: ART_ICONS[items.find((x) => x.cat === c)!.icon][0], image: tabImage(kind, c) })),
  ]

  return (
    <ListShell
      fab={
        kind === 'ads' ? (
          <Button round size="large" icon="plus" to={() => routes.postAd()}>
            {t('MARKET_POST_AD_M')}
          </Button>
        ) : undefined
      }
      hero={{ image: img(HEADER_IMAGES[kind]), title: t(`MARKET_TITLE_${kind.toUpperCase()}_M`) }}
      banner={kind === 'food' ? undefined : bannerImage(BANNERS[kind])}
      tallBanner={kind === 'ocop'}
      heading={<ListHeading kind={kind} count={rows().length} value={quick()} onChange={setQuick} />}
      keyword={keyword()}
      onKeyword={setKeyword}
      placeholder={t(`MARKET_SEARCH_${kind.toUpperCase()}_M`)}
      tabs={tabs()}
      tab={cat()}
      onTab={setCat}
      empty={!rows().length}
      grid
    >
      <For each={rows()}>{(item) => <MarketCard item={item} wide={kind !== 'ocop'} />}</For>
    </ListShell>
  )
}

/** Danh sách một mảng; đồ ăn có màn riêng. */
export default function MarketListScreen(p: { kind: string }) {
  return (
    <Show when={p.kind !== 'food'} fallback={<FoodScreen />}>
      <CategoryList kind={isMarketKind(p.kind) ? p.kind : 'ads'} />
    </Show>
  )
}
