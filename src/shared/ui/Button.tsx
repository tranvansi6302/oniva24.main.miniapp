import { Show, splitProps, type ComponentProps } from 'solid-js'
import { Button as OnivaButton } from 'oniva-design'
import Icon from '@/shared/ui/Icon'
import { resolveIconName } from '@/core/icons/config-icons'
import { routeLink, type RouteTo } from '@/shared/ui/route-link'
import './Button.css'

/** Màu của nút: mỗi tone trỏ về một token màu trong tokens.css. */
export type ButtonTone = 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const TONE: Record<ButtonTone, string> = {
  primary: 'var(--app-primary)',
  accent: 'var(--app-accent)',
  success: 'var(--app-success)',
  warning: 'var(--app-warning)',
  danger: 'var(--app-danger)',
  info: 'var(--app-info)',
  neutral: 'var(--app-text-title)',
}

type OnivaProps = ComponentProps<typeof OnivaButton>

/**
 * Nút của app, kế thừa Button của oniva-design (giữ nguyên mọi prop: size, block, loading, disabled, icon, onClick…), thêm:
 *
 *   <Button>Lưu</Button>                                         // filled màu chính
 *   <Button tone="success" icon="check">Duyệt</Button>           // màu theo tone, icon trái
 *   <Button variant="tinted" tone="danger" icon="trash">Xoá</Button>
 *   <Button variant="outline" tone="info" iconRight="chevron-right">Xem thêm</Button>
 *   <Button variant="gray">Huỷ</Button>
 *
 * - variant: filled (nền đặc) · tinted (nền nhạt 15%) · outline (viền) · gray (nền xám) · plain (chỉ chữ).
 * - tone: primary · accent (cam nhấn) · success · warning · danger · info · neutral. Không truyền = primary. `color` (oniva-design) vẫn dùng được
 *   nhưng ưu tiên tone để màu luôn theo token.
 * - outline + tone neutral: viền nhạt (--app-border), chữ màu thường — nút phụ kiểu "Đăng nhập với Google".
 * - icon: icon trái (của oniva-design). iconRight: icon phải. Nút chỉ có icon dùng `IconButton`.
 * - gradient: nền dải đỏ → cam (--app-button-gradient). Nút chính (filled, tone primary, không `color`) tự dùng dải màu; truyền `gradient={false}` để về màu đặc.
 * - to: màn mở ra, `to={() => routes.xxx(id)}`: chạm là dựng sẵn màn, nhả tay là trượt vào (thay cho onClick + stack.push).
 */
export default function Button(
  p: Omit<OnivaProps, 'variant'> & {
    variant?: OnivaProps['variant'] | 'outline'
    tone?: ButtonTone
    iconRight?: string
    to?: RouteTo
    /** Bo tròn hai đầu (nút nổi). */
    round?: boolean
    /** Nền dải đỏ → cam; mặc định bật cho nút chính, chỉ có tác dụng với variant filled. */
    gradient?: boolean
  },
) {
  const [own, rest] = splitProps(p, ['variant', 'tone', 'iconRight', 'gradient', 'color', 'class', 'children', 'to', 'round', 'onClick', 'onPressStart'])
  const link = routeLink(own.to)
  // nút xám mặc định tone trung tính: icon cùng màu chữ, không lấy màu chính
  const color = () => own.color ?? TONE[own.tone ?? (own.variant === 'gray' ? 'neutral' : 'primary')]
  const outline = () => own.variant === 'outline'
  const gradient = () => own.gradient ?? (!own.color && (!own.variant || own.variant === 'filled') && (!own.tone || own.tone === 'primary'))
  // icon phải cùng màu chữ của nút: filled là chữ trắng, các kiểu khác là màu tone
  const iconColor = () => (!own.variant || own.variant === 'filled' ? 'var(--app-on-accent)' : own.variant === 'gray' ? 'currentColor' : color())
  const iconSize = () => (rest.size === 'small' ? 15 : 18)
  return (
    <OnivaButton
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
      class={`${outline() ? 'app-button-outline' : ''} ${outline() && own.tone === 'neutral' ? 'is-neutral' : ''} ${own.iconRight ? 'app-button-icon-right' : ''} ${gradient() ? 'app-button-gradient' : ''} ${own.round ? 'app-button-round' : ''} ${own.class ?? ''}`}
    >
      {own.children}
      <Show when={own.iconRight}>
        <Icon name={own.iconRight!} size={iconSize()} color={iconColor()} />
      </Show>
    </OnivaButton>
  )
}
