import { createSignal } from 'solid-js'
import EmptyState from '@/shared/ui/EmptyState'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import SegmentedControl from '@/shared/ui/SegmentedControl'
import { t } from '@/core/i18n/i18n'
import { OFFERS } from '@/shared/offers/data'
import OfferList from '@/shared/offers/OfferList'
import { isOfferSaved, savedOffers } from '@/shared/offers/saved'
import '@/shared/styles/screen.css'
import '@/features/offer/offer.css'

/** Ưu đãi: thanh Tất cả / Đã nhận giữ nguyên khi cuộn, bấm phiếu mở sheet chi tiết (dữ liệu tĩnh). */
export default function OffersScreen() {
  const [tab, setTab] = createSignal(0)
  const shown = () => (tab() === 1 ? OFFERS.filter((o) => isOfferSaved(o.code)) : OFFERS)

  return (
    <>
      <ScreenHeader title={t('OFFER_TITLE_M')}>
        <div class="offer-filter">
          <SegmentedControl items={[t('OFFER_FILTER_ALL_M'), `${t('OFFER_FILTER_SAVED_M')} (${savedOffers().length})`]} value={tab()} onChange={setTab} />
        </div>
      </ScreenHeader>
      <div class="screen offer-page">
        <OfferList offers={shown()} showCode empty={<EmptyState icon="gift" title={t('OFFER_SAVED_EMPTY_M')} />} />
      </div>
    </>
  )
}
