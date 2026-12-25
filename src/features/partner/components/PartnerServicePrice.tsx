import { money } from 'oniva-kit/utils/money'
import { t } from '@/core/i18n/i18n'
import '@/features/partner/partner.css'

/** "Từ 250.000₫" hoặc "Liên hệ" khi dịch vụ chưa có giá. */
export default function PartnerServicePrice(p: { price?: number }) {
  return <span class="partner-service-price">{p.price ? t('PARTNER_PRICE_FROM_M', { price: money(Math.round(p.price)) }) : t('PARTNER_CONTACT_PRICE_M')}</span>
}
