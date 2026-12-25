import { Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import Check from 'lucide-solid/icons/check'
import type { LucideIcon } from 'lucide-solid'
import Img from '@/shared/ui/Img'
import { routeLink, type RouteTo } from '@/shared/ui/route-link'
import './VoucherTicket.css'

type Props = {
  icon: LucideIcon
  /** Ảnh ở cuống phiếu; không tải được thì vẽ `icon`. */
  art?: string
  title: string
  sub: string
  /** Mã phiếu, hiện trong khung viền đứt. */
  code?: string
  /** Dòng nhỏ cuối: hạn dùng. */
  meta: string
  action: string
  /** Đã nhận: bỏ nút, `action` chỉ còn là dòng chữ có dấu tích. */
  done?: boolean
  /** Màn mở ra khi bấm; không có thì gọi `onPress`. */
  to?: RouteTo
  onPress?: () => void
}

/** Phiếu ưu đãi dạng vé: cuống ảnh bên trái, đường xé, bên phải là tên + điều kiện, mã + hạn và nút nhận. */
export default function VoucherTicket(p: Props) {
  const link = routeLink(p.to)
  return (
    <button type="button" class="ui-voucher" onPointerDown={() => link?.onPressStart()} onClick={() => (link ? link.onClick() : p.onPress?.())}>
      <span class="ui-voucher-stub">
        <Img class="ui-voucher-art" src={p.art} fallback={<Dynamic component={p.icon} size={28} stroke-width={1.75} aria-hidden="true" />} />
      </span>
      <span class="ui-voucher-body">
        <span class="ui-voucher-title">{p.title}</span>
        <span class="ui-voucher-sub">{p.sub}</span>
        <span class="ui-voucher-foot">
          <span class="ui-voucher-info">
            <Show when={p.code}>
              <span class="ui-voucher-code">{p.code}</span>
            </Show>
            <span class="ui-voucher-meta">{p.meta}</span>
          </span>
          <Show when={p.done} fallback={<span class="ui-voucher-claim">{p.action}</span>}>
            <span class="ui-voucher-taken">
              <Check size={14} strokeWidth={2.5} />
              {p.action}
            </span>
          </Show>
        </span>
      </span>
    </button>
  )
}
