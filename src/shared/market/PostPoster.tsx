import { For, type Component, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import Coffee from 'lucide-solid/icons/coffee'
import Flower from 'lucide-solid/icons/flower-2'
import Gift from 'lucide-solid/icons/gift'
import Heart from 'lucide-solid/icons/heart'
import Leaf from 'lucide-solid/icons/leaf'
import PartyPopper from 'lucide-solid/icons/party-popper'
import Pizza from 'lucide-solid/icons/pizza'
import Snowflake from 'lucide-solid/icons/snowflake'
import Soup from 'lucide-solid/icons/soup'
import Sparkles from 'lucide-solid/icons/sparkles'
import Star from 'lucide-solid/icons/star'
import Sun from 'lucide-solid/icons/sun'
import TreePine from 'lucide-solid/icons/tree-pine'
import Utensils from 'lucide-solid/icons/utensils'
import type { PostBackground } from '@/shared/market/posts'
import './post-bg.css'

type Shape = Component<{ size?: number; fill?: string }>

/** Hoạ tiết của từng nền; `solid` là tô đặc hình. */
const PATTERNS: Partial<Record<PostBackground, { shapes: Shape[]; solid?: boolean }>> = {
  love: { shapes: [Heart], solid: true },
  party: { shapes: [PartyPopper, Sparkles, Star, Gift] },
  food: { shapes: [Utensils, Coffee, Pizza, Soup] },
  nature: { shapes: [Leaf, Flower, Sun, Leaf] },
  winter: { shapes: [Snowflake, TreePine, Snowflake, Gift] },
}

/** Vị trí hoạ tiết quanh mép, chừa giữa cho chữ: [trái %, trên %, cỡ, xoay]. */
const SPOTS = [
  [5, 8, 34, -18],
  [27, 3, 20, 12],
  [55, 9, 26, -8],
  [83, 5, 38, 16],
  [92, 40, 20, -12],
  [80, 76, 32, -20],
  [56, 83, 22, 10],
  [31, 76, 28, -6],
  [6, 80, 36, 18],
  [2, 45, 18, -10],
]

/** Khung bài nền màu: hoạ tiết phía sau, nội dung ở giữa. */
export default function PostPoster(p: { bg: PostBackground; children: JSX.Element }) {
  const pattern = () => PATTERNS[p.bg]
  return (
    <div class={`ui-post-poster ui-post-bg is-${p.bg}`}>
      <For each={pattern() ? SPOTS : []}>
        {([left, top, size, turn], i) => (
          <span class="ui-post-deco" style={{ left: `${left}%`, top: `${top}%`, transform: `rotate(${turn}deg)` }} aria-hidden="true">
            <Dynamic component={pattern()!.shapes[i() % pattern()!.shapes.length]} size={size} fill={pattern()!.solid ? 'currentColor' : 'none'} />
          </span>
        )}
      </For>
      <div class="ui-post-poster-body">{p.children}</div>
    </div>
  )
}
