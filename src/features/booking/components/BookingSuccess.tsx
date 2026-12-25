import { img } from '@/core/assets/image-map'
import { onMount, Show } from 'solid-js'
import { useStack } from 'oniva-design'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import Tag from '@/shared/ui/Tag'
import { t } from '@/core/i18n/i18n'
import { openTab, type TabKey } from '@/app/shell/shell-context'
import OrderHero from '@/shared/bookings/OrderHero'
import type { LocalBooking } from '@/shared/bookings/types'
import InfoCell from '@/features/booking/components/InfoCell'
import InfoRow from '@/features/booking/components/InfoRow'
import ServiceThumb from '@/features/booking/components/ServiceThumb'
import { formatDay } from '@/features/booking/slots'

const successIcon = img('BOOKING_SUCCESS_ICON_M')

/** Gửi xong: báo thành công, tóm tắt lịch vừa đặt, nút xem ở tab Hoạt động hoặc về trang chủ. */
export default function BookingSuccess(p: { booking: LocalBooking }) {
  const stack = useStack()
  const goTab = (key: TabKey) => {
    stack.popToRoot()
    openTab(key)
  }
  const when = () => (p.booking.timeSlot ? `${formatDay(p.booking.date)} • ${p.booking.timeSlot}` : t('BOOKING_BOOK_NOW_M'))

  let root: HTMLDivElement | undefined
  // vừa gửi xong: đưa màn về đầu, không giữ vị trí cuộn của bước trước
  onMount(() => root?.closest('.oniva-nav-scroll')?.scrollTo({ top: 0 }))

  return (
    <div class="booking-page booking-success-page" ref={root}>
      <OrderHero booking={p.booking} />
      <div class="screen booking">
        <div class="booking-success-head">
          <img class="booking-success-icon" src={successIcon} alt="" draggable={false} />
          <h2 class="booking-success-title">{t('BOOKING_SUCCESS_TITLE_M')}</h2>
          <p class="booking-success-desc">{t('BOOKING_SUCCESS_DESC_M')}</p>
        </div>

        <Card class="booking-section">
          <div class="booking-summary-head">
            <ServiceThumb src={p.booking.serviceImage} alt={p.booking.serviceName} />
            <div class="booking-summary-text">
              <span class="booking-service-name">{p.booking.serviceName}</span>
              <span class="booking-info-label">{t('BOOKING_ORDER_ID_M', { id: p.booking.id })}</span>
            </div>
            <Tag tone="warning" size="small">
              {t('BOOKING_STATUS_PENDING_M')}
            </Tag>
          </div>
          <InfoRow icon="calendar" value={when()} />
          <InfoRow icon="map-pin" value={p.booking.address} />
          <Show when={p.booking.offerCode}>
            <InfoRow icon="percent" label={t('BOOKING_OFFER_TITLE_M')} value={p.booking.offerCode!} />
          </Show>
          <div class="booking-pair">
            <InfoCell label={t('BOOKING_CUSTOMER_M')} value={p.booking.customerName} />
            <InfoCell label={t('BOOKING_CONTACT_M')} value={p.booking.phone} />
          </div>
        </Card>
      </div>

      <div class="screen-footer is-bar">
        <Button size="large" variant="gray" class="booking-footer-back" onClick={() => goTab('home')}>
          {t('COMMON_HOME_M')}
        </Button>
        <Button size="large" class="booking-footer-main" onClick={() => goTab('activity')}>
          {t('BOOKING_VIEW_ORDER_M')}
        </Button>
      </div>
    </div>
  )
}
