import { Show, splitProps, type ComponentProps } from 'solid-js'
import { Button as HomeBookingButton } from 'homebooking-design'
import Icon from '@/shared/ui/Icon'
import { resolveIconName } from '@/core/icons/config-icons'
import { routeLink, type RouteTo } from '@/shared/ui/route-link'
import './Button.css'

/** Màu của nút: mỗi tone trỏ về một token màu trong tokens.css. */
export type ButtonTone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const TONE: Record<ButtonTone, string> = {
  primary: 'var(--app-primary)',
  success: 'var(--app-success)',
  warning: 'var(--app-warning)',
  danger: 'var(--app-danger)',
  info: 'var(--app-info)',
  neutral: 'var(--app-text-title)',
}

type HomeBookingProps = ComponentProps<typeof HomeBookingButton>

/**
 * Nút của app, kế thừa Button của homebooking-design (giữ nguyên mọi prop: size, block, loading, disabled, icon, onClick…), thêm:
 *
 *   <Button>Lưu</Button>                                         // filled màu chính
 *   <Button tone="success" icon="check">Duyệt</Button>           // màu theo tone, icon trái
 *   <Button variant="tinted" tone="danger" icon="trash">Xoá</Button>
 *   <Button variant="outline" tone="info" iconRight="chevron-right">Xem thêm</Button>
 *   <Button variant="gray">Huỷ</Button>
 *
 * - variant: filled (nền đặc) · tinted (nền nhạt 15%) · outline (viền) · gray (nền xám) · plain (chỉ chữ).
 * - tone: primary · success · warning · danger · info · neutral. Không truyền = primary. `color` (homebooking-design) vẫn dùng được
 *   nhưng ưu tiên tone để màu luôn theo token.
 * - outline + tone neutral: viền nhạt (--app-border), chữ màu thường — nút phụ kiểu "Đăng nhập với Google".
 * - icon: icon trái (của homebooking-design). iconRight: icon phải. Nút chỉ có icon dùng `IconButton`.
 * - to: màn mở ra, `to={() => routes.xxx(id)}`: chạm là dựng sẵn màn, nhả tay là trượt vào (thay cho onClick + stack.push).
 */
export default function Button(
  p: Omit<HomeBookingProps, 'variant'> & {
    variant?: HomeBookingProps['variant'] | 'outline'
    tone?: ButtonTone
    iconRight?: string
    to?: RouteTo
  },
) {
  const [own, rest] = splitProps(p, ['variant', 'tone', 'iconRight', 'color', 'class', 'children', 'to', 'onClick', 'onPressStart'])
  const link = routeLink(own.to)
  // nút xám mặc định tone trung tính: icon cùng màu chữ, không lấy màu chính
  const color = () => own.color ?? TONE[own.tone ?? (own.variant === 'gray' ? 'neutral' : 'primary')]
  const outline = () => own.variant === 'outline'
  // icon phải cùng màu chữ của nút: filled là chữ trắng, các kiểu khác là màu tone
  const iconColor = () => (!own.variant || own.variant === 'filled' ? 'var(--app-on-accent)' : own.variant === 'gray' ? 'currentColor' : color())
  const iconSize = () => (rest.size === 'small' ? 15 : 18)
  return (
    <HomeBookingButton
      {...rest}
      icon={rest.icon ? resolveIconName(rest.icon) : rest.icon}
      onPressStart={() => {
        own.onPressStart?.()
        link?.onPressStart()
      }}
      onClick={(e) => {
        own.onClick?.(e)
        link?.onClick()
      }}
      variant={own.variant === 'outline' ? 'plain' : own.variant}
      color={color()}
      class={`${outline() ? 'app-button-outline' : ''} ${outline() && own.tone === 'neutral' ? 'is-neutral' : ''} ${own.iconRight ? 'app-button-icon-right' : ''} ${own.class ?? ''}`}
    >
      {own.children}
      <Show when={own.iconRight}>
        <Icon name={own.iconRight!} size={iconSize()} color={iconColor()} />
      </Show>
    </HomeBookingButton>
  )
}
