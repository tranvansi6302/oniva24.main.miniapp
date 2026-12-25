import { Show } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import type { ContactForm } from '@/features/market/contact-form'
import { offerFor } from '@/shared/offers/saved'
import TextField from '@/shared/ui/TextField'

/** Các ô liên hệ; `address` là nhãn ô địa chỉ (bỏ trống = không hỏi địa chỉ). `kind`: loại đơn, để báo mã ưu đãi sẽ áp. */
export default function ContactFields(p: { form: ContactForm; address?: string; noteLabel?: string; kind?: string }) {
  return (
    <div class="screen-form">
      <Show when={offerFor(p.kind)}>{(o) => <p class="market-offer-note">{t('MARKET_OFFER_APPLY_M', { code: o().code })}</p>}</Show>
      <TextField floating label={t('MARKET_NAME_M')} value={p.form.name()} error={p.form.errors().name} onInput={p.form.setName} />
      <TextField floating label={t('MARKET_PHONE_M')} inputmode="tel" value={p.form.phone()} error={p.form.errors().phone} onInput={p.form.setPhone} />
      <Show when={p.address}>
        <TextField floating label={p.address} value={p.form.address()} error={p.form.errors().address} onInput={p.form.setAddress} />
      </Show>
      <TextField floating label={p.noteLabel ?? t('MARKET_NOTE_M')} multiline rows={3} value={p.form.note()} onInput={p.form.setNote} />
    </div>
  )
}
