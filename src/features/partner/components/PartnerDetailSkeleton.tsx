import { For } from 'solid-js'
import Skeleton from '@/shared/ui/Skeleton'
import '@/shared/ui/ProfileHero.css'
import '@/features/partner/partner.css'

/** Khung chờ của màn chi tiết đối tác: ảnh tròn, tên, 3 số liệu, vài thẻ dịch vụ. */
export default function PartnerDetailSkeleton() {
  return (
    <div class="partner-detail" aria-busy="true">
      <div class="ui-hero">
        <div class="ui-hero-cover" />
        <span class="ui-hero-media">
          <Skeleton circle width="100%" height="100%" />
        </span>
      </div>
      <div class="partner-skeleton">
        <Skeleton height="64px" />
        <For each={[0, 1, 2]}>{() => <Skeleton height="72px" />}</For>
      </div>
    </div>
  )
}
