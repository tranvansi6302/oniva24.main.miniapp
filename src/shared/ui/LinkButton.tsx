import { splitProps, type JSX } from 'solid-js'
import { routeLink, type RouteTo } from '@/shared/ui/route-link'
import './LinkButton.css'

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'primary' | 'sub' | 'danger' | 'info'
  /** Màn mở ra: `to={() => routes.xxx()}` (chạm là dựng sẵn, nhả tay là trượt vào). */
  to?: RouteTo
}

/** Nút dạng chữ: Xem thêm, Quên mật khẩu, Gửi lại. */
export default function LinkButton(p: Props) {
  const [own, rest] = splitProps(p, ['tone', 'class', 'to'])
  const link = routeLink(own.to)
  return (
    <button
      type="button"
      {...rest}
      {...(link ? { onPointerDown: link.onPressStart, onClick: link.onClick } : {})}
      class={`app-link-button tone-${own.tone ?? 'primary'} ${own.class ?? ''}`}
    />
  )
}
