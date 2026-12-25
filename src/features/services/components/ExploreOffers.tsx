import LinkButton from '@/shared/ui/LinkButton'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import { OFFERS } from '@/shared/offers/data'
import OfferList from '@/shared/offers/OfferList'
import '@/features/services/services.css'

/** Số phiếu hiện trên tab; còn lại xem ở màn Ưu đãi. */
const OFFER_COUNT = 3

/** Ưu đãi dành cho bạn: vài phiếu đầu (bấm mở sheet chi tiết) + "Xem tất cả". */
export default function ExploreOffers() {
  return (
    <section class="services-ex-block">
      <div class="services-ex-block-head">
        <h2 class="services-ex-block-title">{t('SERVICES_OFFERS_TITLE_M')}</h2>
        <LinkButton to={() => routes.offers()}>{t('SERVICES_OFFERS_ALL_M')}</LinkButton>
      </div>
      <OfferList offers={OFFERS.slice(0, OFFER_COUNT)} />
    </section>
  )
}
