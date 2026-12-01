import { splitProps, type ComponentProps } from 'solid-js'
import { ListItem as HomeBookingListItem } from 'homebooking-design'
import { routeLink, type RouteTo } from '@/shared/ui/route-link'
import { resolveIconName } from '@/core/icons/config-icons'

/**
 * Dòng danh sách của homebooking-design (giữ nguyên mọi prop), thêm `to`: màn mở ra khi bấm.
 *   <ListItem label="Hồ sơ" to={() => routes.profile(role)} />   // chạm là dựng sẵn màn, nhả tay là trượt vào
 */
export default function ListItem(p: ComponentProps<typeof HomeBookingListItem> & { to?: RouteTo }) {
  const [own, rest] = splitProps(p, ['to', 'onClick', 'onPressStart'])
  const link = routeLink(own.to)
  return (
    <HomeBookingListItem
      {...rest}
      icon={rest.icon ? resolveIconName(rest.icon) : rest.icon}
      onPressStart={() => {
        own.onPressStart?.()
        link?.onPressStart()
      }}
      // không có to / onClick thì để undefined: dòng không bấm được (không chevron, không hiệu ứng chạm)
      onClick={
        own.to || own.onClick
          ? () => {
              own.onClick?.()
              link?.onClick()
            }
          : undefined
      }
    />
  )
}
