import { img } from '@/core/assets/image-map'
import Img from './Img'

const defaultAvatar = img('COMMON_AVATAR_DEFAULT_M')
import './Avatar.css'

/** Ảnh đại diện tròn; chưa có ảnh / ảnh lỗi → ảnh mặc định của app (logo Oniva24). */
export default function Avatar(p: { src?: string | null; size: number; class?: string }) {
  return (
    <span class={`ui-avatar ${p.class ?? ''}`} style={{ width: `${p.size}px`, height: `${p.size}px` }}>
      <Img src={p.src} fallback={<img src={defaultAvatar} alt="" draggable={false} />} />
    </span>
  )
}
