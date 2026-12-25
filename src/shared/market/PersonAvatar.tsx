import { Show } from 'solid-js'
import Avatar from '@/shared/ui/Avatar'
import InitialsAvatar from '@/shared/ui/InitialsAvatar'
import './PostCard.css'

/** Ảnh người đăng: bài của mình dùng ảnh tài khoản, người khác là chữ viết tắt, màu theo tên. */
export default function PersonAvatar(p: { name: string; mine: boolean; avatar?: string; small?: boolean }) {
  const tone = () => [...p.name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return (
    <Show when={p.mine} fallback={<InitialsAvatar class={`ui-post-avatar ${p.small ? 'is-small' : ''}`} src="" name={p.name} tone={tone()} />}>
      <Avatar src={p.avatar} size={p.small ? 32 : 40} />
    </Show>
  )
}
