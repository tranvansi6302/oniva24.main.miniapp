import { createEffect, createRoot, createSignal, on } from 'solid-js'
import { toast } from 'oniva-design'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { OFFERS } from '@/shared/offers/data'

/** Mã đã nhận, giữ trong phiên (chưa có API mã ưu đãi). Đặt đúng loại đơn thì mã tự áp. */
const [saved, setSaved] = createRoot(() => createSignal<string[]>([]))

// mã là của tài khoản đang đăng nhập: đăng xuất / đổi tài khoản thì bỏ
createRoot(() =>
  createEffect(
    on(
      () => session()?.user?.id,
      () => setSaved([]),
      { defer: true },
    ),
  ),
)

export const isOfferSaved = (code: string) => saved().includes(code)
export const savedOffers = saved

/** Mã đã nhận dùng được cho loại đơn này. */
export const offerFor = (kind?: string) => OFFERS.find((o) => o.kind === kind && isOfferSaved(o.code))

export const saveOffer = (code: string) => {
  if (isOfferSaved(code)) return
  setSaved([...saved(), code])
  toast('success', t('OFFER_SAVED_TOAST_M', { code }))
}

/** Đặt xong: mã đã dùng không còn trong danh sách đã nhận. */
export const useUpOffer = (code: string) => {
  setSaved(saved().filter((x) => x !== code))
}
