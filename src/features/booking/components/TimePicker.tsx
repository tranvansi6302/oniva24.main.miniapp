import { For, Show } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import { BOOKING_DAYS_AHEAD, BOOKING_TIMES, dateAfter } from '@/features/booking/slots'

const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

/** Chọn ngày (dải ngày vuốt ngang) và giờ (lưới mốc giờ); mốc đã qua thì mờ, không bấm được. */
export default function TimePicker(p: {
  date: string
  slot: string
  slots: readonly string[]
  onDate: (date: string) => void
  onSlot: (slot: string) => void
}) {
  const days = Array.from({ length: BOOKING_DAYS_AHEAD + 1 }, (_, i) => {
    const value = dateAfter(i)
    const [y = 0, m = 1, d = 1] = value.split('-').map(Number)
    return { value, day: d, weekday: WEEKDAY[new Date(y, m - 1, d).getDay()]! }
  })

  return (
    <>
      <div class="booking-days">
        <For each={days}>
          {(d) => (
            <button type="button" class="booking-day" classList={{ 'is-on': p.date === d.value }} onClick={() => p.onDate(d.value)}>
              <span class="booking-day-name">{d.weekday}</span>
              <span class="booking-day-num">{d.day}</span>
            </button>
          )}
        </For>
      </div>
      <div class="booking-times">
        <For each={BOOKING_TIMES}>
          {(x) => (
            <button type="button" class="booking-time" classList={{ 'is-on': p.slot === x }} disabled={!p.slots.includes(x)} onClick={() => p.onSlot(x)}>
              {x}
            </button>
          )}
        </For>
      </div>
      <Show when={!p.slots.length}>
        <p class="booking-hint">{t('BOOKING_NO_SLOTS_TODAY_M')}</p>
      </Show>
    </>
  )
}
