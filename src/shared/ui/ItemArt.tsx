import { Dynamic } from 'solid-js/web'
import { ART_ICONS, type ArtIcon } from '@/shared/ui/art-icons'
import Img from '@/shared/ui/Img'
import './ItemArt.css'

/** Ảnh của một mục; chưa có ảnh / ảnh lỗi thì vẽ icon trên nền màu nhạt. Kích thước do `class` ngoài quyết định. */
export default function ItemArt(p: { image?: string; icon: ArtIcon; alt: string; class?: string }) {
  return (
    <span class={`ui-art is-${ART_ICONS[p.icon][1]} ${p.class ?? ''}`}>
      <Img
        class="ui-art-img"
        src={p.image}
        alt={p.alt}
        fallback={
          <span class="ui-art-icon" role="img" aria-label={p.alt}>
            <Dynamic component={ART_ICONS[p.icon][0]} size="100%" stroke-width={1.6} />
          </span>
        }
      />
    </span>
  )
}
