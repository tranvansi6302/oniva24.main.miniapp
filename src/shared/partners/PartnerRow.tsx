import { useStack } from 'oniva-design'
import Icon from '@/shared/ui/Icon'
import InitialsAvatar from '@/shared/ui/InitialsAvatar'
import Star from '@/shared/ui/Star'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import type { Partner } from '@/shared/partners/types'
import './PartnerRow.css'

/** Một đối tác trong danh sách: ảnh, tên, sao + lượt đánh giá, khu vực · số dịch vụ; bấm mở hồ sơ. */
export default function PartnerRow(p: { partner: Partner; tone?: number; onPress?: () => void }) {
  const link = useStack().link(() => routes.partnerDetail(p.partner.id))
  const name = () => p.partner.name || t('PARTNER_DEFAULT_NAME_M')
  const sub = () =>
    [
      p.partner.distance > 0 ? t('PARTNER_DISTANCE_KM_M', { km: p.partner.distance }) : '',
      p.partner.location || t('SERVICES_PARTNERS_ADDRESS_FALLBACK_M'),
      t('PARTNER_SERVICE_COUNT_M', { n: p.partner.serviceCount }),
    ]
      .filter(Boolean)
      .join(' · ')
  const press = () => {
    p.onPress?.()
    link.onPressStart()
  }
  return (
    <button type="button" class="partners-row" onPointerDown={press} onClick={link.onClick}>
      <InitialsAvatar class="partners-row-avatar" src={p.partner.avatar} name={name()} tone={p.tone} />
      <span class="partners-row-info">
        <span class="partners-row-name">{name()}</span>
        <span class="partners-row-rating">
          <Star />
          <b>{p.partner.rating.toFixed(1)}</b>
          <span>({t('PARTNER_REVIEWS_M', { n: p.partner.reviewCount.toLocaleString('vi-VN') })})</span>
        </span>
        <span class="partners-row-sub">{sub()}</span>
      </span>
      <Icon name="chevron-right" size={18} color="var(--app-placeholder)" />
    </button>
  )
}
