import { Show } from 'solid-js'
import Img from '@/shared/ui/Img'
import './InitialsAvatar.css'

/** Ảnh đại diện; chưa có ảnh / ảnh lỗi thì hiện 2 chữ viết tắt trên nền màu thương hiệu. `class` đặt kích thước và bo góc. */
export default function InitialsAvatar(p: { src: string; name: string; tone?: number; class: string }) {
  const initials = () =>
    p.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('')
  const letters = () => <span class={`ui-initials is-tone-${(p.tone ?? 0) % 4} ${p.class}`}>{initials()}</span>
  return (
    <Show when={p.src} fallback={letters()}>
      <Img src={p.src} alt={p.name} class={`ui-avatar-photo ${p.class}`} fallback={letters()} />
    </Show>
  )
}
