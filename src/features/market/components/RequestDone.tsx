import { onMount, Show } from 'solid-js'
import { useStack } from 'oniva-design'
import { openTab, type TabKey } from '@/app/shell/shell-context'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import { orderText } from '@/shared/bookings/order-kind'
import OrderHero from '@/shared/bookings/OrderHero'
import type { LocalBooking } from '@/shared/bookings/types'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'

const successIcon = img('BOOKING_SUCCESS_ICON_M')

/** Gửi xong: ONIVA24 sẽ liên hệ xác nhận, tóm tắt yêu cầu, nút về trang chủ hoặc xem ở tab Hoạt động. */
export default function RequestDone(p: { request: LocalBooking; title?: string }) {
  const stack = useStack()
  const goTab = (key: TabKey) => {
    stack.popToRoot()
    openTab(key)
  }
  let root: HTMLDivElement | undefined
  onMount(() => root?.closest('.oniva-nav-scroll')?.scrollTo({ top: 0 }))

  return (
    <div class="market-page" ref={root}>
      <OrderHero booking={p.request} />
      <div class="screen market-done">
        <img class="market-done-icon" src={successIcon} alt="" draggable={false} />
        <h2 class="market-done-title">{p.title ?? orderText(p.request, 'CREATED')}</h2>
        <p class="market-done-desc">{t('MARKET_DONE_DESC_M')}</p>
        <Card class="market-done-card">
          <span class="market-row-title">{p.request.serviceName}</span>
          <span class="market-row-by">{t('MARKET_DONE_CODE_M', { id: p.request.id })}</span>
          <span class="market-done-line">
            {p.request.customerName} · {p.request.phone}
          </span>
          <span class="market-done-line">{p.request.address}</span>
          <span class="market-done-line">{p.request.conditionNote}</span>
          <Show when={p.request.offerCode}>
            <span class="market-done-line">
              {t('BOOKING_OFFER_TITLE_M')}: {p.request.offerCode}
            </span>
          </Show>
        </Card>
      </div>
      <div class="screen-footer is-bar">
        <Button size="large" variant="gray" onClick={() => goTab('home')}>
          {t('COMMON_HOME_M')}
        </Button>
        <Button size="large" class="market-footer-main" onClick={() => goTab('activity')}>
          {t('MARKET_DONE_VIEW_M')}
        </Button>
      </div>
    </div>
  )
}
