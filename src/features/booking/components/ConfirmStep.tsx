import { Show, type JSX } from 'solid-js'
import Icon from '@/shared/ui/Icon'
import LinkButton from '@/shared/ui/LinkButton'
import { t } from '@/core/i18n/i18n'
import BookingBlock from '@/features/booking/components/BookingBlock'
import { formatDay } from '@/features/booking/slots'
import type { BookingForm } from '@/features/booking/booking-form'

const Line = (p: { label: string; children: JSX.Element }) => (
  <div class="booking-line">
    <span class="booking-line-label">{p.label}</span>
    <span class="booking-line-value">{p.children}</span>
  </div>
)

/** Bước 3: xem lại, mỗi khối có nút Sửa quay về đúng bước. */
export default function ConfirmStep(p: { form: BookingForm }) {
  const edit = (step: 1 | 2) => <LinkButton onClick={() => p.form.goTo(step)}>{t('BOOKING_EDIT_ADDRESS_M')}</LinkButton>

  return (
    <>
      <BookingBlock title={t('BOOKING_SERVICE_M')} right={edit(1)}>
        <Line label={t('BOOKING_SERVICE_M')}>{p.form.service()?.name}</Line>
        <Line label={t('BOOKING_CONDITION_M')}>{p.form.conditionNote().trim() || t('BOOKING_NO_CONDITION_M')}</Line>
        <Show when={p.form.photos().length}>
          <Line label={t('BOOKING_PHOTOS_M')}>{p.form.photos().length}</Line>
        </Show>
      </BookingBlock>

      <BookingBlock title={t('BOOKING_INFO_TIME_TITLE_M')} right={edit(2)}>
        <Line label={t('BOOKING_CUSTOMER_M')}>{p.form.name()}</Line>
        <Line label={t('BOOKING_PHONE_M')}>{p.form.phone()}</Line>
        <Line label={t('BOOKING_ADDRESS_M')}>{p.form.addressText()}</Line>
        <Line label={t('BOOKING_TIME_TITLE_M')}>
          {formatDay(p.form.date())} · {p.form.slot()}
        </Line>
        <Line label={t('BOOKING_PAYMENT_METHOD_M')}>{t('BOOKING_PAY_AFTER_SERVICE_M')}</Line>
      </BookingBlock>

      <p class="booking-assure">
        <Icon name="shield-check" size={16} color="currentColor" />
        <span>{t('BOOKING_CALL_BEFORE_VISIT_M')}</span>
      </p>
    </>
  )
}
