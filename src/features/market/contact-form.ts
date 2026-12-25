import { createSignal } from 'solid-js'
import { toast } from 'oniva-design'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import type { LocalBooking } from '@/shared/bookings/types'
import { isPhone, sendRequest, type RequestInput } from '@/shared/market/requests'
import { offerFor, useUpOffer } from '@/shared/offers/saved'

/** Họ tên, số điện thoại, địa chỉ, ghi chú + gửi yêu cầu: dùng chung cho mọi form của chợ. */
export function createContactForm(opts: { needAddress?: () => boolean; address?: string } = {}) {
  // chưa gõ thì lấy tên tài khoản (kể cả khi đăng nhập sau lúc mở màn)
  const [typedName, setName] = createSignal<string>()
  const name = () => typedName() ?? session()?.user?.name ?? ''
  const [phone, setPhone] = createSignal('')
  const [address, setAddress] = createSignal(opts.address ?? '')
  const [note, setNote] = createSignal('')
  const [touched, setTouched] = createSignal(false)
  const [sending, setSending] = createSignal(false)
  const [done, setDone] = createSignal<LocalBooking>()

  const errors = () => ({
    name: touched() && !name().trim() ? t('MARKET_ERROR_NAME_M') : undefined,
    phone: touched() && !isPhone(phone()) ? t('MARKET_ERROR_PHONE_M') : undefined,
    address: touched() && opts.needAddress?.() && !address().trim() ? t('MARKET_ERROR_ADDRESS_M') : undefined,
  })

  /** Kiểm tra rồi gửi; `own` là phần riêng của từng luồng (tên đơn, ghi chú thêm, địa chỉ ghép…). */
  const submit = async (own: Partial<RequestInput> & { title: string }) => {
    setTouched(true)
    const e = errors()
    if (e.name || e.phone || e.address) {
      toast('warning', e.name ?? e.phone ?? e.address!)
      return
    }
    if (sending()) return
    setSending(true)
    try {
      const offerCode = offerFor(own.kind)?.code
      const request = { offerCode, name: name(), phone: phone(), address: address(), ...own, note: [own.note, note().trim()].filter(Boolean).join('. ') }
      setDone(await withOverlayLoading(() => sendRequest(request)))
      if (offerCode) useUpOffer(offerCode)
    } finally {
      setSending(false)
    }
  }

  return { name, setName, phone, setPhone, address, setAddress, note, setNote, errors, sending, done, submit }
}

export type ContactForm = ReturnType<typeof createContactForm>
