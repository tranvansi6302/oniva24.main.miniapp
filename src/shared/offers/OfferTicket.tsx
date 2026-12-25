import VoucherTicket from '@/shared/ui/VoucherTicket'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import type { Offer } from '@/shared/offers/data'

/** Phiếu của một mã ưu đãi. */
export default function OfferTicket(p: { offer: Offer; showCode?: boolean; saved?: boolean; onPress: () => void }) {
  return (
    <VoucherTicket
      icon={p.offer.icon}
      art={img(p.offer.art)}
      title={t(p.offer.titleKey)}
      sub={t(p.offer.conditionKey)}
      code={p.showCode ? p.offer.code : undefined}
      meta={`${t('SERVICES_OFFERS_EXPIRY_M')} ${p.offer.expiry}`}
      action={t(p.saved ? 'OFFER_SAVED_M' : 'SERVICES_OFFERS_TAKE_M')}
      done={p.saved}
      onPress={p.onPress}
    />
  )
}
