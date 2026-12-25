import { Show } from 'solid-js'
import Icon from '@/shared/ui/Icon'
import { t } from '@/core/i18n/i18n'
import type { PartnerDetail } from '@/features/partner/types'
import '@/features/partner/partner.css'

/** "2.4 km • Quận, Phường • Phục vụ trong 15 km" của đối tác; không có gì thì không vẽ. */
export default function PartnerLocationLine(p: { detail: PartnerDetail; withDistance?: boolean }) {
  const text = () =>
    [
      p.withDistance && p.detail.distance > 0 ? t('PARTNER_DISTANCE_KM_M', { km: p.detail.distance }) : '',
      p.detail.location,
      p.detail.receiveRadiusKm ? t('PARTNER_RADIUS_M', { km: p.detail.receiveRadiusKm }) : '',
    ]
      .filter(Boolean)
      .join(' • ')
  return (
    <Show when={text()}>
      <span class="partner-meta is-wrap">
        <Icon name="map-pin" size={13} class="partner-meta-icon" />
        <span class="partner-meta-text">{text()}</span>
      </span>
    </Show>
  )
}
