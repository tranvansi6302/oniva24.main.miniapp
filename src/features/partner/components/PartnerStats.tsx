import Star from '@/shared/ui/Star'
import { t } from '@/core/i18n/i18n'
import type { PartnerDetail } from '@/features/partner/types'
import '@/shared/ui/ProfileHero.css'

/** Một hàng 3 số liệu của đối tác: điểm đánh giá, lượt phục vụ, kinh nghiệm. */
export default function PartnerStats(p: { detail: PartnerDetail }) {
  const count = (n: number) => n.toLocaleString('vi-VN')
  return (
    <div class="ui-facts">
      <div class="ui-fact">
        <span class="ui-fact-value">
          <Star />
          {p.detail.rating.toFixed(1)}
        </span>
        <span class="ui-fact-label">{t('PARTNER_REVIEWS_M', { n: count(p.detail.reviewCount) })}</span>
      </div>
      <div class="ui-fact">
        <span class="ui-fact-value">{p.detail.servedCount ? count(p.detail.servedCount) : '—'}</span>
        <span class="ui-fact-label">{t('PARTNER_STAT_SERVED_SHORT_M')}</span>
      </div>
      <div class="ui-fact">
        <span class="ui-fact-value">{p.detail.experienceYears ? t('PARTNER_STAT_EXP_VALUE_M', { years: p.detail.experienceYears }) : '—'}</span>
        <span class="ui-fact-label">{t('PARTNER_STAT_EXP_M')}</span>
      </div>
    </div>
  )
}
