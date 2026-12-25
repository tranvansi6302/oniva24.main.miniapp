import { For } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import type { BookingStep } from '@/features/booking/types'

const STEPS = ['BOOKING_STEP_SERVICE_M', 'BOOKING_STEP_INFO_M', 'BOOKING_STEP_CONFIRM_M']

/** Thanh tiến trình 3 bước của form đặt lịch: mỗi bước một vạch và tên bước. */
export default function BookingSteps(p: { step: BookingStep }) {
  return (
    <ol class="booking-steps">
      <For each={STEPS}>
        {(key, i) => (
          <li class="booking-steps-item" classList={{ 'is-reached': p.step > i(), 'is-current': p.step === i() + 1 }}>
            {i() + 1}. {t(key)}
          </li>
        )}
      </For>
    </ol>
  )
}
