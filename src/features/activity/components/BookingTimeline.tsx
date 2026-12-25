import { For, Show } from 'solid-js'
import { formatDateTime } from 'oniva-kit/utils/date'
import Icon from '@/shared/ui/Icon'
import { t } from '@/core/i18n/i18n'
import { orderText } from '@/shared/bookings/order-kind'
import type { LocalBooking } from '@/shared/bookings/types'
import { scheduleText } from '@/features/activity/schedule'

type StepState = 'done' | 'current' | 'upcoming'

/** Tiến trình đơn: đã đặt → chờ xác nhận (đang ở đây) → đã xác nhận → đang thực hiện → hoàn thành. */
export default function BookingTimeline(p: { booking: LocalBooking }) {
  const allSteps = (): { title: string; desc: string; time: string; state: StepState }[] => [
    {
      title: orderText(p.booking, 'CREATED'),
      desc: t('ACTIVITY_TL_BOOKED_DESC_M', { id: p.booking.id }),
      time: formatDateTime(p.booking.createdAt),
      state: 'done',
    },
    {
      title: t('ACTIVITY_TL_PENDING_M'),
      desc: orderText(p.booking, 'PENDING_DESC'),
      time: scheduleText(p.booking, t('ACTIVITY_BOOK_NOW_M'), ' '),
      state: 'current',
    },
    { title: t('ACTIVITY_TL_CONFIRMED_M'), desc: orderText(p.booking, 'CONFIRMED_DESC'), time: t('ACTIVITY_TL_UPCOMING_M'), state: 'upcoming' },
    { title: orderText(p.booking, 'PROGRESS'), desc: orderText(p.booking, 'PROGRESS_DESC'), time: t('ACTIVITY_TL_UPCOMING_M'), state: 'upcoming' },
    { title: orderText(p.booking, 'DONE'), desc: orderText(p.booking, 'DONE_DESC'), time: t('ACTIVITY_TL_UPCOMING_M'), state: 'upcoming' },
  ]

  // bước đang ở: chờ xác nhận = 1, đã xác nhận = 2, hoàn thành = qua hết; đã huỷ chỉ còn "đã đặt" và "đã huỷ"
  const steps = () => {
    const all = allSteps()
    const status = p.booking.status
    if (status === 'cancelled') return [all[0]!, { title: t('ACTIVITY_STATUS_CANCELLED_M'), desc: '', time: '', state: 'current' as const }]
    const at = { pending: 1, confirmed: 2, done: all.length }[status]
    return all.map((s, i) => {
      const state: StepState = i < at ? 'done' : i === at ? 'current' : 'upcoming'
      // bước đã qua không còn ghi "Sắp tới"
      return { ...s, state, time: i >= 2 && state !== 'upcoming' ? '' : s.time }
    })
  }

  return (
    <ol class="activity-timeline">
      <For each={steps()}>
        {(s, i) => (
          <li class="activity-timeline-step" classList={{ 'is-reached': s.state !== 'upcoming', 'is-done': s.state === 'done' }}>
            <div class="activity-timeline-rail">
              <span class="activity-timeline-dot">
                <Show when={s.state !== 'upcoming'}>
                  <Icon name="check" size={14} color="currentColor" />
                </Show>
              </span>
              <Show when={i() < steps().length - 1}>
                <span class="activity-timeline-line" />
              </Show>
            </div>
            <div class="activity-timeline-body">
              <div class="activity-timeline-head">
                <span class="activity-timeline-title">{s.title}</span>
                <span class="activity-timeline-time">{s.time}</span>
              </div>
              <span class="activity-timeline-desc">{s.desc}</span>
            </div>
          </li>
        )}
      </For>
    </ol>
  )
}
