import { createMemo, createSignal, For, Show } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import Button from '@/shared/ui/Button'
import EmptyState from '@/shared/ui/EmptyState'
import PageHeader from '@/shared/ui/PageHeader'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import SegmentedControl from '@/shared/ui/SegmentedControl'
import SkeletonList from '@/shared/ui/SkeletonList'
import { t } from '@/core/i18n/i18n'
import { routes } from '@/app/routes'
import { listLocalBookings, localBookingsKey } from '@/shared/bookings/local-bookings'
import type { LocalBooking } from '@/shared/bookings/types'
import BookingDetailSheet from '@/features/activity/components/BookingDetailSheet'
import ActivityRow from '@/features/activity/components/ActivityRow'
import '@/features/activity/activity.css'

/** Chờ xác nhận / đã xác nhận tính là "Sắp tới"; đã xong / đã huỷ lấy từ API khi có. */
const TABS = ['upcoming', 'done', 'cancelled'] as const
const tabOf = (b: LocalBooking) => (b.status === 'done' || b.status === 'cancelled' ? b.status : 'upcoming')

/** Tab Hoạt động: ba nhóm Sắp tới / Đã xong / Đã huỷ trên lịch đã đặt của chính tài khoản đang đăng nhập (mới vào chưa đặt gì thì trống). Bấm một thẻ xem chi tiết + tiến trình. */
export default function ActivityScreen() {
  const bookings = createQuery(localBookingsKey, listLocalBookings)
  const [tab, setTab] = createSignal(0)
  const [selected, setSelected] = createSignal<LocalBooking>()
  const rows = createMemo(() => (bookings.data() ?? []).filter((b) => tabOf(b) === TABS[tab()]))

  return (
    <>
      <PullToRefresh sources={[bookings]}>
        <PageHeader title={t('ACTIVITY_TITLE_M')} subtitle={t('ACTIVITY_SUBTITLE_M')} />
        <div class="activity-tab">
          <SegmentedControl items={TABS.map((k) => t(`ACTIVITY_STATUS_${k.toUpperCase()}_M`))} value={tab()} onChange={setTab} />
          <Show when={!bookings.loading() || bookings.data()} fallback={<SkeletonList rows={3} avatar />}>
            <Show
              when={rows().length}
              fallback={
                <EmptyState
                  title={t('ACTIVITY_EMPTY_M')}
                  action={
                    <Button size="small" variant="tinted" to={() => routes.services()}>
                      {t('ACTIVITY_EXPLORE_M')}
                    </Button>
                  }
                />
              }
            >
              <ul class="activity-rows">
                <For each={rows()}>
                  {(b) => (
                    <li>
                      <ActivityRow booking={b} onOpen={() => setSelected(b)} />
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </Show>
        </div>
      </PullToRefresh>
      <BookingDetailSheet booking={selected()} onClose={() => setSelected(undefined)} />
    </>
  )
}
