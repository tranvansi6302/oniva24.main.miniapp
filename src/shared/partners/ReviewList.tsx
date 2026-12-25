import { For, Show } from 'solid-js'
import InitialsAvatar from '@/shared/ui/InitialsAvatar'
import Star from '@/shared/ui/Star'
import type { Review } from '@/shared/partners/reviews'
import './ReviewList.css'

/** Danh sách đánh giá của khách: avatar chữ, tên, điểm, ngày, nhận xét. */
export default function ReviewList(p: { reviews: Review[] }) {
  return (
    <div class="partners-reviews">
      <For each={p.reviews}>
        {(r, i) => (
          <article class="partners-review">
            <InitialsAvatar class="partners-review-avatar" src="" name={r.author} tone={i() % 4} />
            <div class="partners-review-body">
              <div class="partners-review-head">
                <span class="partners-review-author">{r.author}</span>
                <span class="partners-review-date">{r.date}</span>
              </div>
              <Show when={r.rating}>
                <span class="partners-review-score">
                  <Star />
                  {r.rating?.toFixed(1)}
                </span>
              </Show>
              <p class="partners-review-text">{r.comment}</p>
            </div>
          </article>
        )}
      </For>
    </div>
  )
}
