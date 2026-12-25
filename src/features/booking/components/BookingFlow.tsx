import { createEffect, createSignal, Match, on, Show, Switch } from 'solid-js'
import { onLeave, useStack } from 'oniva-design'
import Button from '@/shared/ui/Button'
import Icon from '@/shared/ui/Icon'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import AddressFormSheet from '@/shared/addresses/AddressFormSheet'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import type { UserAddress } from '@/shared/addresses/types'
import AddressPickerSheet from '@/features/booking/components/AddressPickerSheet'
import BookingSteps from '@/features/booking/components/BookingSteps'
import BookingSuccess from '@/features/booking/components/BookingSuccess'
import ConfirmStep from '@/features/booking/components/ConfirmStep'
import ContactStep from '@/features/booking/components/ContactStep'
import ServiceStep from '@/features/booking/components/ServiceStep'
import { createBookingForm } from '@/features/booking/booking-form'
import '@/shared/styles/screen.css'
import '@/features/booking/booking.css'

/** Form đặt lịch 3 bước (dịch vụ & tình trạng → thông tin, địa chỉ, giờ → xác nhận). Khách chưa đăng nhập sang bước 2 thì mở đăng nhập. */
export default function BookingFlow(p: { serviceId?: string }) {
  const stack = useStack()
  const requireLogin = useRequireLogin()
  const userId = () => session()?.user?.id ?? ''
  const form = createBookingForm({
    serviceId: () => p.serviceId,
    userId,
    fallbackName: () => session()?.user?.name ?? '',
  })
  const [picking, setPicking] = createSignal(false)
  const [addressFormOpen, setAddressFormOpen] = createSignal(false)
  const [editing, setEditing] = createSignal<UserAddress>()
  let root: HTMLDivElement | undefined

  // đổi bước thì về đầu trang; đăng xuất thì về bước 1
  createEffect(on(form.step, () => root?.closest('.oniva-nav-scroll')?.scrollTo({ top: 0 }), { defer: true }))
  createEffect(on(userId, (id) => !id && form.reset(), { defer: true }))

  // nút Back ở bước 2, 3 lùi một bước; gửi xong thì rời màn bình thường
  onLeave(() => {
    if (form.submitted() || form.step() === 1) return true
    form.back()
    return false
  })

  const next = () => {
    if (form.step() === 1 && !requireLogin(undefined, () => form.next())) return
    form.next()
  }
  const openAddressForm = (address?: UserAddress) => {
    setPicking(false)
    setEditing(address)
    setAddressFormOpen(true)
  }

  return (
    <Show
      when={form.submitted()}
      fallback={
        <div class="booking-page" ref={root}>
          <ScreenHeader title={t('BOOKING_TITLE_M')} onBack={() => (form.step() > 1 ? form.back() : stack.pop())}>
            <BookingSteps step={form.step()} />
          </ScreenHeader>
          <PullToRefresh sources={[form.profile, form.addresses, form.detail, form.groups]}>
            <div class="booking-body">
              <Switch>
                <Match when={form.step() === 1}>
                  <ServiceStep form={form} />
                </Match>
                <Match when={form.step() === 2}>
                  <ContactStep form={form} onPickAddress={() => setPicking(true)} />
                </Match>
                <Match when={form.step() === 3}>
                  <ConfirmStep form={form} />
                </Match>
              </Switch>
              <Show when={form.error()}>
                <p class="booking-error" role="alert">
                  <Icon name="alert-triangle" size={18} color="currentColor" />
                  <span>{t(form.error())}</span>
                </p>
              </Show>
            </div>
          </PullToRefresh>

          <div class="screen-footer booking-footer">
            <Show when={form.step() > 1}>
              <Button size="large" variant="gray" class="app-button-pill booking-footer-back" onClick={form.back}>
                {t('BOOKING_BACK_M')}
              </Button>
            </Show>
            <Button size="large" class="app-button-pill booking-footer-main" onClick={() => (form.step() === 3 ? void form.submit() : next())}>
              {t(form.step() === 3 ? 'BOOKING_CONFIRM_M' : 'BOOKING_CONTINUE_M')}
            </Button>
          </div>

          <AddressPickerSheet
            visible={picking()}
            addresses={form.addresses.data()}
            selectedId={form.address()?.id}
            onSelect={(id) => {
              form.selectAddress(id)
              setPicking(false)
            }}
            onEdit={openAddressForm}
            onAdd={() => openAddressForm()}
            onClose={() => setPicking(false)}
          />
          <AddressFormSheet
            visible={addressFormOpen()}
            userId={userId()}
            address={editing()}
            onClose={() => setAddressFormOpen(false)}
            onSaved={() => form.addressSaved(editing()?.id)}
          />
        </div>
      }
    >
      <BookingSuccess booking={form.submitted()!} />
    </Show>
  )
}
