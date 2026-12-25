import { Show } from 'solid-js'
import { useStack } from 'oniva-design'
import Clock from 'lucide-solid/icons/clock'
import Star from 'lucide-solid/icons/star'
import { routes } from '@/app/routes'
import { etaOf } from '@/shared/market/data'
import type { MarketItem } from '@/shared/market/types'
import ItemArt from '@/shared/ui/ItemArt'
import './FoodCard.css'

/** Một quán: `wide` là thẻ ảnh lớn cuộn ngang, mặc định là dòng trong danh sách. */
export default function FoodCard(p: { item: MarketItem; wide?: boolean }) {
  const link = useStack().link(() => routes.marketItem(p.item.id))
  return (
    <button type="button" class="food-card" classList={{ 'is-wide': p.wide }} onPointerDown={link.onPressStart} onClick={link.onClick}>
      <span class="food-card-media">
        <ItemArt class="food-card-art" image={p.item.image} icon={p.item.icon} alt={p.item.title} />
        <Show when={p.wide}>
          <span class="food-card-eta">
            <Clock size={12} />
            {etaOf(p.item)}
          </span>
        </Show>
      </span>
      <span class="food-card-body">
        <span class="food-card-name">{p.item.title}</span>
        <span class="food-card-meta">
          <span class="food-card-rating">
            <Star size={13} fill="currentColor" />
            {p.item.rating}
          </span>
          <span>{p.item.place}</span>
          <Show when={!p.wide}>
            <span>{etaOf(p.item)}</span>
          </Show>
        </span>
        <span class="food-card-price">{p.item.price}</span>
      </span>
    </button>
  )
}
