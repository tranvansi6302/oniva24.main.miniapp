import { img } from '@/core/assets/image-map'
import Img from '@/shared/ui/Img'

const defaultService = img('COMMON_SERVICE_DEFAULT_THUMB_M')

/** Ảnh vuông của dịch vụ; chưa có ảnh / ảnh lỗi thì dùng ảnh mặc định. */
export default function ServiceThumb(p: { src?: string; alt: string; size?: 'small' | 'medium' }) {
  const cls = () => `booking-thumb ${p.size === 'small' ? 'is-small' : ''}`
  return <Img src={p.src} alt={p.alt} class={cls()} fallback={<img class={cls()} src={defaultService} alt={p.alt} draggable={false} />} />
}
