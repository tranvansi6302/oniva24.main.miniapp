import { For } from 'solid-js'
import { useStack } from 'oniva-design'
import { routes } from '@/app/routes'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import BottomSheet from '@/shared/ui/BottomSheet'
import '@/app/shell/book-sheet.css'

const ITEMS = [
  { key: 'HOME_QUICK_RIDE_M', image: img('HOME_QUICK_RIDE_ICON_M'), open: () => routes.trip('ride') },
  { key: 'HOME_QUICK_DELIVERY_M', image: img('HOME_QUICK_DELIVERY_ICON_M'), open: () => routes.trip('delivery') },
  { key: 'HOME_QUICK_FOOD_M', image: img('HOME_QUICK_FOOD_ICON_M'), open: () => routes.marketList('food') },
  { key: 'SHELL_BOOK_STAY_M', image: img('HOME_MENU_STAY_ICON_M'), open: () => routes.marketList('stay') },
]

/** Bấm nút Đặt lịch giữa thanh tab: chọn đặt xe, giao hàng, giao đồ ăn hay đặt lưu trú. */
export default function BookSheet(p: { visible: boolean; onClose: () => void }) {
  const stack = useStack()
  const pick = (item: (typeof ITEMS)[number]) => {
    p.onClose()
    stack.push(item.open())
  }
  return (
    <BottomSheet visible={p.visible} title={t('SHELL_BOOK_TITLE_M')} fitContent onClose={p.onClose}>
      <div class="app-book">
        <For each={ITEMS}>
          {(item) => (
            <button type="button" class="app-book-item" onClick={() => pick(item)}>
              <img class="app-book-art" src={item.image} alt="" draggable={false} />
              <span class="app-book-label">{t(item.key)}</span>
            </button>
          )}
        </For>
      </div>
    </BottomSheet>
  )
}
