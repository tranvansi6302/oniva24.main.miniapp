import { For } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import Heart from 'lucide-solid/icons/heart'
import MessageCircle from 'lucide-solid/icons/message-circle'
import PartyPopper from 'lucide-solid/icons/party-popper'
import Sparkles from 'lucide-solid/icons/sparkles'
import Users from 'lucide-solid/icons/users'
import '@/features/community/community.css'

const SHAPES = [Heart, MessageCircle, Sparkles, Users, PartyPopper]

/** [trái %, trên %, cỡ, xoay]: rải đều, dày hơn về bên phải để chữ tiêu đề thoáng. */
const SPOTS = [
  [36, 8, 20, -14],
  [52, 30, 30, 12],
  [66, 4, 24, -8],
  [73, 40, 18, 16],
  [91, 36, 34, -12],
  [60, 66, 16, 8],
  [83, 70, 24, 14],
  [28, 40, 14, -6],
  [3, 46, 18, -18],
  [44, 76, 22, 10],
]

/** Hoạ tiết mạng xã hội (tim, bình luận, lấp lánh…) sau header Cộng đồng. */
export default function HeaderPattern() {
  return (
    <For each={SPOTS}>
      {([left, top, size, turn], i) => (
        <span class="community-deco" style={{ left: `${left}%`, top: `${top}%`, transform: `rotate(${turn}deg)` }}>
          <Dynamic component={SHAPES[i() % SHAPES.length]} size={size} />
        </span>
      )}
    </For>
  )
}
