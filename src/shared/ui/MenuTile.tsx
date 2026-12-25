import { Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import Icon from './Icon'
import Img from './Img'
import type { SvgIcon } from './svg-icon'
import { routeLink, type RouteTo } from './route-link'
import './MenuTile.css'

/**
 * Ô menu tròn 46px + tên 2 dòng. Đặt nhiều ô trong `<div class="ui-tiles">` (lưới 4 cột).
 *   <MenuTile icon="calendar" label="Lịch học" onClick={...} />
 *   <MenuTile image={item.iconUrl} label={item.name} />
 *   <MenuTile icon={m.icon} label={t(m.titleKey)} to={m.open} />   // mục menu mở màn: chạm là dựng sẵn, nhả tay là trượt vào
 */
export default function MenuTile(p: {
  label: string
  icon?: string
  svg?: SvgIcon
  image?: string
  to?: RouteTo
  onClick?: () => void
  onPressStart?: () => void
}) {
  const link = routeLink(p.to)
  return (
    <button
      type="button"
      class="ui-tile"
      classList={{ 'is-tappable': !!(p.onClick || p.to) }}
      onPointerDown={() => {
        p.onPressStart?.()
        link?.onPressStart()
      }}
      onClick={() => {
        p.onClick?.()
        link?.onClick()
      }}
    >
      <span class="ui-tile-icon" classList={{ 'is-image': !!p.image }}>
        <Show
          when={p.image}
          fallback={
            <Show when={p.svg} fallback={<Show when={p.icon}>{(name) => <Icon name={name()} size={22} color="currentColor" />}</Show>}>
              {(Svg) => <Dynamic component={Svg()} size={22} strokeWidth={1.75} />}
            </Show>
          }
        >
          <Img src={p.image} />
        </Show>
      </span>
      <span class="ui-tile-label">{p.label}</span>
    </button>
  )
}
