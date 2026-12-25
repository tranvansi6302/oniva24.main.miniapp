import { createMemo, createSignal, For, Show } from 'solid-js'
import { fold } from 'oniva-design'
import Alert from '@/shared/ui/Alert'
import Card from '@/shared/ui/Card'
import Icon from '@/shared/ui/Icon'
import SearchBar from '@/shared/ui/SearchBar'
import { t } from '@/core/i18n/i18n'
import { makePhoneCall } from '@/core/native/device'
import FaqItem from '@/features/account/components/FaqItem'
import { FAQS, HOTLINE, HOTLINE_DISPLAY, SUPPORT_ADDRESS, SUPPORT_EMAIL } from '@/features/account/constants'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

/** Trung tâm trợ giúp: thông tin liên hệ (chạm hotline để gọi) và FAQ có ô tìm. */
export default function HelpCenterScreen() {
  const [search, setSearch] = createSignal('')
  const [open, setOpen] = createSignal<string | null>(FAQS[0]?.question ?? null)
  const [callFailed, setCallFailed] = createSignal(false)

  const shown = createMemo(() => {
    const q = fold(search().trim())
    return q ? FAQS.filter((f) => fold(`${f.question} ${f.answer}`).includes(q)) : FAQS
  })

  const call = async () => {
    if (!(await makePhoneCall(HOTLINE))) setCallFailed(true)
  }

  return (
    <div class="screen account-help">
      <SearchBar noCancel value={search()} placeholder={t('ACCOUNT_FAQ_SEARCH_M')} onInput={setSearch} />
      <Card class="account-contact">
        <span class="account-contact-title">{t('ACCOUNT_CONTACT_TITLE_M')}</span>
        <button type="button" class="account-contact-row is-hotline" onClick={() => void call()}>
          <span class="account-contact-icon">
            <Icon name="phone" size={18} color="currentColor" />
          </span>
          <span class="account-contact-body">
            <span class="account-contact-label">{t('ACCOUNT_HOTLINE_LABEL_M')}</span>
            <span class="account-contact-value">{HOTLINE_DISPLAY}</span>
          </span>
        </button>
        <div class="account-contact-row is-email">
          <span class="account-contact-icon">
            <Icon name="mail" size={18} color="currentColor" />
          </span>
          <span class="account-contact-body">
            <span class="account-contact-label">{t('ACCOUNT_EMAIL_LABEL_M')}</span>
            <span class="account-contact-value">{SUPPORT_EMAIL}</span>
          </span>
        </div>
        <div class="account-contact-row">
          <span class="account-contact-icon">
            <Icon name="map-pin" size={18} color="currentColor" />
          </span>
          <span class="account-contact-body">
            <span class="account-contact-label">{t('ACCOUNT_ADDRESS_LABEL_M')}</span>
            <span class="account-contact-text">{SUPPORT_ADDRESS}</span>
          </span>
        </div>
        <div class="account-contact-hours">
          <Icon name="clock" size={14} color="currentColor" />
          <span>{t('ACCOUNT_WORKING_HOURS_M')}</span>
        </div>
      </Card>
      <section class="account-faq-list">
        <h3 class="screen-section-title">{t('ACCOUNT_FAQ_TITLE_M')}</h3>
        <Show when={shown().length} fallback={<p class="account-empty-text is-boxed">{t('ACCOUNT_FAQ_EMPTY_M')}</p>}>
          <For each={shown()}>
            {(f) => <FaqItem item={f} open={open() === f.question} onToggle={() => setOpen((o) => (o === f.question ? null : f.question))} />}
          </For>
        </Show>
      </section>
      <Alert
        visible={callFailed()}
        tone="info"
        icon="phone"
        title={t('ACCOUNT_HOTLINE_TITLE_M')}
        message={t('ACCOUNT_HOTLINE_FALLBACK_M', { phone: HOTLINE_DISPLAY })}
        actions={[{ text: t('COMMON_CLOSE_M') }]}
        onAction={() => setCallFailed(false)}
        onClose={() => setCallFailed(false)}
      />
    </div>
  )
}
