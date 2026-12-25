import { For, Show } from 'solid-js'
import Card from '@/shared/ui/Card'
import Icon from '@/shared/ui/Icon'
import { t } from '@/core/i18n/i18n'
import type { LocalBooking } from '@/shared/bookings/types'

/** Hai ô Khách hàng / Liên hệ. `icons`: kèm icon trước nhãn (thẻ trong danh sách). */
export default function ContactPair(p: { booking: LocalBooking; icons?: boolean }) {
  const cells = () => [
    { icon: 'user', label: t('ACTIVITY_CUSTOMER_M'), value: p.booking.customerName },
    { icon: 'phone', label: t('ACTIVITY_CONTACT_M'), value: p.booking.phone },
  ]
  return (
    <div class="activity-pair">
      <For each={cells()}>
        {(c) => (
          <Card sub class="activity-pair-cell">
            <span class="activity-label">
              <Show when={p.icons}>
                <Icon name={c.icon} size={14} color="currentColor" />
              </Show>
              {c.label}
            </span>
            <span class="activity-strong">{c.value}</span>
          </Card>
        )}
      </For>
    </div>
  )
}
