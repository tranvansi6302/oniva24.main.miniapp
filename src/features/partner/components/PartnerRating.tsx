import Star from '@/shared/ui/Star'
import { t } from '@/core/i18n/i18n'
import '@/features/partner/partner.css'

/** Sao + điểm + "(n đánh giá)" của đối tác. */
export default function PartnerRating(p: { rating: number; reviewCount: number }) {
  return (
    <span class="partner-rating">
      <Star />
      <span class="partner-rating-value">{p.rating.toFixed(1)}</span>
      <span class="partner-meta-text">({t('PARTNER_REVIEWS_M', { n: p.reviewCount.toLocaleString('vi-VN') })})</span>
    </span>
  )
}
