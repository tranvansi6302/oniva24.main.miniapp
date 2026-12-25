import { Show } from 'solid-js'
import { useStack } from 'oniva-design'
import LinkButton from '@/shared/ui/LinkButton'
import Skeleton from '@/shared/ui/Skeleton'
import TextField from '@/shared/ui/TextField'
import { t } from '@/core/i18n/i18n'
import { routes } from '@/app/routes'
import BookingBlock from '@/features/booking/components/BookingBlock'
import BookingField from '@/features/booking/components/BookingField'
import TimePicker from '@/features/booking/components/TimePicker'
import type { BookingForm } from '@/features/booking/booking-form'

/** Bước 2: thông tin liên hệ (sửa ở màn Hồ sơ), địa chỉ thực hiện, ngày giờ hẹn. */
export default function ContactStep(p: { form: BookingForm; onPickAddress: () => void }) {
  const profileLink = useStack().link(() => routes.profile())
  const ready = () => p.form.profile.data() !== undefined || !!p.form.profile.error()
  return (
    <>
      <BookingBlock title={t('BOOKING_CONTACT_TITLE_M')}>
        <Show when={ready()} fallback={<Skeleton height="104px" />}>
          <BookingField
            label={t('BOOKING_FULL_NAME_M')}
            value={p.form.name() || t('BOOKING_NO_NAME_M')}
            empty={!p.form.name()}
            onPointerDown={profileLink.onPressStart}
            onClick={profileLink.onClick}
          />
          <Show
            when={p.form.savedPhone()}
            fallback={<TextField label={t('BOOKING_PHONE_M')} type="tel" value={p.form.typedPhone()} onInput={p.form.setTypedPhone} />}
          >
            <BookingField label={t('BOOKING_PHONE_M')} value={p.form.savedPhone()} onPointerDown={profileLink.onPressStart} onClick={profileLink.onClick} />
          </Show>
        </Show>
      </BookingBlock>

      <BookingBlock title={t('BOOKING_ADDRESS_M')} right={<LinkButton onClick={() => p.onPickAddress()}>{t('BOOKING_ADDRESS_BOOK_M')}</LinkButton>}>
        <Show
          when={p.form.savedAddress()}
          fallback={<TextField label={t('BOOKING_PLACE_LABEL_M')} value={p.form.typedAddress()} onInput={p.form.setTypedAddress} />}
        >
          <BookingField wrap picker label={t('BOOKING_PLACE_LABEL_M')} value={p.form.savedAddress()} onClick={() => p.onPickAddress()} />
        </Show>
      </BookingBlock>

      <BookingBlock
        title={t('BOOKING_TIME_TITLE_M')}
        right={<span class="booking-month">{t('BOOKING_MONTH_M', { month: Number(p.form.date().slice(5, 7)) })}</span>}
      >
        <TimePicker date={p.form.date()} slot={p.form.slot()} slots={p.form.slots()} onDate={p.form.setDate} onSlot={p.form.setSlot} />
      </BookingBlock>
    </>
  )
}
