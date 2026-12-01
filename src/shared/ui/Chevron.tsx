import Icon from './Icon'

/** Mũi tên (caret) của bộ icon chung: trái / phải / lên / xuống, xoay từ icon `chevron-right`, màu theo currentColor. */
const ROTATE = { right: 0, down: 90, left: 180, up: 270 } as const

export default function Chevron(p: { dir?: keyof typeof ROTATE; size?: number; class?: string; name?: string }) {
  return (
    <span
      class={p.class}
      style={{ display: 'inline-flex', transform: `rotate(${ROTATE[p.dir ?? 'right']}deg)`, 'flex-shrink': 0 }}
      aria-hidden="true"
    >
      <Icon name={p.name ?? 'chevron-right'} size={p.size ?? 16} color="currentColor" />
    </span>
  )
}
