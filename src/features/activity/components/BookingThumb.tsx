import { Show } from 'solid-js'
import { img } from '@/core/assets/image-map'
import type { OrderKind } from '@/shared/bookings/types'
import { isArtIcon } from '@/shared/ui/art-icons'
import Img from '@/shared/ui/Img'
import ItemArt from '@/shared/ui/ItemArt'

const defaultService = img('COMMON_SERVICE_DEFAULT_THUMB_M')

/** Đơn không có ảnh riêng thì dùng hình của loại đặt (như các ô ở Trang chủ). */
const KIND_ART: Partial<Record<OrderKind, string>> = { ride: img('HOME_QUICK_RIDE_ICON_M'), delivery: img('HOME_QUICK_DELIVERY_ICON_M') }

/** Ảnh của đơn: ảnh món / phòng / dịch vụ, hoặc hình loại đặt; không có nữa thì icon của yêu cầu, ảnh lỗi thì ảnh mặc định. Không khung nền. */
export default function BookingThumb(p: { src?: string; kind?: OrderKind; icon?: string; alt: string }) {
  const art = () => (!p.src && p.kind ? KIND_ART[p.kind] : undefined)
  const icon = () => (!p.src && !art() && isArtIcon(p.icon) ? p.icon : undefined)
  return (
    <Show
      when={icon()}
      fallback={
        <Img
          src={p.src ?? art()}
          alt={p.alt}
          class={art() ? 'activity-thumb is-art' : 'activity-thumb'}
          fallback={<img class="activity-thumb is-art" src={defaultService} alt={p.alt} draggable={false} />}
        />
      }
    >
      {(name) => <ItemArt class="activity-thumb" icon={name()} alt={p.alt} />}
    </Show>
  )
}
