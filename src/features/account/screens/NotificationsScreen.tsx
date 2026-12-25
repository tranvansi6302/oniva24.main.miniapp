import { For, Show } from 'solid-js'
import { useStack } from 'oniva-design'
import { createQuery } from 'oniva-kit/cache/query'
import { formatDateTime } from 'oniva-kit/utils/date'
import Clock from 'lucide-solid/icons/clock'
import EmptyState from '@/shared/ui/EmptyState'
import Img from '@/shared/ui/Img'
import { openTab } from '@/app/shell/shell-context'
import { img } from '@/core/assets/image-map'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { listLocalBookings, localBookingsKey } from '@/shared/bookings/local-bookings'
import { orderText } from '@/shared/bookings/order-kind'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

const empty = img('ACCOUNT_NOTIFICATION_EMPTY_M')

/** Thông báo: chưa có API nên dựng từ các đơn đã đặt trên máy đang chờ xác nhận. Bấm vào mở tab Hoạt động. */
export default function NotificationsScreen() {
  const stack = useStack()
  const bookings = createQuery(localBookingsKey, listLocalBookings)
  const pending = () => (session() ? (bookings.data() ?? []).filter((b) => b.status === 'pending') : [])
  const openActivity = () => {
    stack.popToRoot()
    openTab('activity')
  }

  return (
    <Show
      when={pending().length}
      fallback={
        <div class="screen-state is-page">
          <EmptyState image={<Img src={empty} eager class="account-state-image" />} title={t('ACCOUNT_NOTIFICATIONS_EMPTY_M')} />
        </div>
      }
    >
      <ul class="account-notices">
        <For each={pending()}>
          {(b) => (
            <li>
              <button type="button" class="account-notice" onClick={openActivity}>
                <span class="account-notice-icon">
                  <Clock size={20} stroke-width={1.75} aria-hidden="true" />
                </span>
                <span class="account-notice-body">
                  <span class="account-notice-title">{orderText(b, 'NOTICE')}</span>
                  <span class="account-notice-desc">{t('ACCOUNT_NOTIFICATION_PENDING_DESC_M', { name: b.serviceName, id: b.id })}</span>
                  <span class="account-notice-time">{formatDateTime(b.createdAt)}</span>
                </span>
              </button>
            </li>
          )}
        </For>
      </ul>
    </Show>
  )
}
