import { Show } from 'solid-js'
import { useStack } from 'oniva-design'
import { routes } from '@/app/routes'
import type { MarketItem } from '@/shared/market/types'
import ItemArt from '@/shared/ui/ItemArt'
import './MarketCard.css'

/** Card một mục (trang chủ và danh sách): hình trên, tên, giá, người bán. `wide` = hình 4:3, mặc định vuông. */
export default function MarketCard(p: { item: MarketItem; wide?: boolean; class?: string }) {
  const link = useStack().link(() => routes.marketItem(p.item.id))
  return (
    <button type="button" class={`ui-mcard ${p.class ?? ''}`} classList={{ 'is-wide': p.wide }} onPointerDown={link.onPressStart} onClick={link.onClick}>
      <ItemArt class="ui-mcard-art" image={p.item.image} icon={p.item.icon} alt={p.item.title} />
      <span class="ui-mcard-body">
        <span class="ui-mcard-name">{p.item.title}</span>
        <span class="ui-mcard-price">{p.item.price}</span>
        <Show when={p.item.by !== p.item.title}>
          <span class="ui-mcard-by">{p.item.by}</span>
        </Show>
      </span>
    </button>
  )
}
