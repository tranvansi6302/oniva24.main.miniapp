import { For } from 'solid-js'
import Skeleton from './Skeleton'
import './CardsSkeleton.css'

/** Khung chờ cho dải 2 card (sản phẩm, cửa hàng). */
const CardsSkeleton = (p: { ratio?: string }) => (
  <div class="ui-skel-cards">
    <For each={[0, 1]}>
      {() => (
        <div class="ui-skel-card">
          <div class="ui-skel-cover" style={{ 'aspect-ratio': p.ratio ?? '16 / 9' }}>
            <Skeleton height="100%" radius="0" />
          </div>
          <div class="ui-skel-card-body">
            <Skeleton circle height="40px" class="ui-skel-logo" />
            <Skeleton width="75%" height="10px" />
            <Skeleton width="50%" height="10px" />
            <Skeleton height="36px" radius="8px" />
          </div>
        </div>
      )}
    </For>
  </div>
)

export default CardsSkeleton
