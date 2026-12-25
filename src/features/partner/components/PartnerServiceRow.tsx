import { Show } from 'solid-js'
import { useStack } from 'oniva-design'
import Icon from '@/shared/ui/Icon'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import type { PartnerServiceItem } from '@/features/partner/types'
import PartnerServicePrice from '@/features/partner/components/PartnerServicePrice'
import '@/features/partner/partner.css'

/** Thẻ một dịch vụ của đối tác: tên, mô tả ngắn, giá ở dưới, "Chi tiết" bên phải; bấm mở chi tiết dịch vụ. */
export default function PartnerServiceRow(p: { service: PartnerServiceItem }) {
  const link = useStack().link(() => routes.serviceDetail(p.service.serviceId))
  return (
    <button type="button" class="partner-service-row" onPointerDown={link.onPressStart} onClick={link.onClick}>
      <span class="partner-service-row-body">
        <span class="partner-service-name">{p.service.name || t('PARTNER_DEFAULT_SERVICE_NAME_M')}</span>
        <Show when={p.service.meta}>
          <span class="partner-meta">{p.service.meta}</span>
        </Show>
        <PartnerServicePrice price={p.service.price} />
      </span>
      <span class="partner-service-more">
        {t('PARTNER_SERVICE_MORE_M')}
        <Icon name="chevron-right" size={14} color="currentColor" />
      </span>
    </button>
  )
}
