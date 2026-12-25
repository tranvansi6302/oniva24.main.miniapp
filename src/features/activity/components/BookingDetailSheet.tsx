import { Show } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Card from '@/shared/ui/Card'
import { t } from '@/core/i18n/i18n'
import { orderKind, orderText } from '@/shared/bookings/order-kind'
import OrderKindBadge from '@/shared/bookings/OrderKindBadge'
import type { LocalBooking } from '@/shared/bookings/types'
import BookingStatusTag from '@/features/activity/components/BookingStatusTag'
import BookingThumb from '@/features/activity/components/BookingThumb'
import BookingTimeline from '@/features/activity/components/BookingTimeline'
import ContactPair from '@/features/activity/components/ContactPair'
import InfoLine from '@/features/activity/components/InfoLine'
import { scheduleText } from '@/features/activity/schedule'

/** Chi tiết một lịch đặt: dịch vụ, tiến trình, thông tin đặt lịch, ghi chú. `booking` rỗng = đóng. */
export default function BookingDetailSheet(p: { booking?: LocalBooking; onClose: () => void }) {
  // giữ lịch cũ trong lúc sheet đang trượt xuống
  let last: LocalBooking | undefined
  const shown = () => (last = p.booking ?? last)

  return (
    <BottomSheet visible={!!p.booking} title={t('ACTIVITY_SHEET_TITLE_M')} detents={[0.92]} onClose={p.onClose}>
      <Show when={shown()}>
        {(b) => (
          <div class="activity-sheet">
            <OrderKindBadge booking={b()} />
            <Card class="activity-card-head">
              <BookingThumb src={b().serviceImage} kind={b().kind} icon={b().icon} alt={b().serviceName} />
              <div class="activity-card-title">
                <span class="activity-name">{b().serviceName}</span>
                <span class="activity-label">{t('ACTIVITY_ORDER_ID_M', { id: b().id })}</span>
              </div>
              <BookingStatusTag status={b().status} />
            </Card>

            <Card class="activity-sheet-section">
              <h3 class="activity-sheet-title">{t('ACTIVITY_TIMELINE_TITLE_M')}</h3>
              <BookingTimeline booking={b()} />
            </Card>

            <Card class="activity-sheet-section">
              <h3 class="activity-sheet-title">{orderText(b(), 'INFO')}</h3>
              <InfoLine icon="calendar" text={scheduleText(b(), t('ACTIVITY_BOOK_NOW_M'))} />
              <InfoLine icon="map-pin" text={b().address} />
              <Show when={b().offerCode}>
                <InfoLine icon="percent" text={`${t('BOOKING_OFFER_TITLE_M')}: ${b().offerCode}`} />
              </Show>
              <ContactPair booking={b()} />
            </Card>

            <Show
              when={orderKind(b()) === 'service'}
              fallback={
                <Show when={b().conditionNote}>
                  <Card class="activity-sheet-section">
                    <h3 class="activity-sheet-title">{t('ACTIVITY_ORDER_NOTE_TITLE_M')}</h3>
                    <span class="activity-text">{b().conditionNote}</span>
                  </Card>
                </Show>
              }
            >
              <Card class="activity-sheet-section">
                <h3 class="activity-sheet-title">{t('ACTIVITY_NOTES_TITLE_M')}</h3>
                <div class="activity-condition">
                  <span class="activity-condition-label">{t('ACTIVITY_CONDITION_LABEL_M')}</span>
                  <span class="activity-text">{b().conditionNote || t('ACTIVITY_NO_CONDITION_M')}</span>
                </div>
                <Card sub class="activity-extra">
                  <span class="activity-label">{t('ACTIVITY_EXTRA_REQUEST_M')}</span>
                  <span class="activity-text">{b().specialRequest || t('ACTIVITY_NO_EXTRA_REQUEST_M')}</span>
                </Card>
              </Card>
            </Show>
          </div>
        )}
      </Show>
    </BottomSheet>
  )
}
