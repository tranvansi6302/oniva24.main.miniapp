import { createSignal, For, Show } from 'solid-js'
import { toast } from 'oniva-design'
import { t } from '@/core/i18n/i18n'
import { createContactForm } from '@/features/market/contact-form'
import ContactFields from '@/features/market/components/ContactFields'
import RequestDone from '@/features/market/components/RequestDone'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import Button from '@/shared/ui/Button'
import Chip from '@/shared/ui/Chip'
import TextField from '@/shared/ui/TextField'
import '@/shared/styles/screen.css'
import '@/features/market/market.css'

const CATEGORIES = ['Sửa chữa', 'Vận chuyển', 'Làm đẹp', 'Ăn uống', 'Mua bán', 'Khác']

/** Đối tác đăng tin quảng cáo: nội dung, nhóm, giá, liên hệ. Đăng tin miễn phí (không bán gói đẩy tin trong app). Gửi xong chờ ONIVA24 liên hệ duyệt. */
export default function PostAdScreen() {
  const form = createContactForm({ needAddress: () => true })
  const [title, setTitle] = createSignal('')
  const [price, setPrice] = createSignal('')
  const [cat, setCat] = createSignal(CATEGORIES[0]!)
  const [touched, setTouched] = createSignal(false)

  const requireLogin = useRequireLogin()

  const send = () => {
    if (!requireLogin()) return
    setTouched(true)
    if (!title().trim()) {
      toast('warning', t('MARKET_ERROR_TITLE_M'))
      return
    }
    void form.submit({
      kind: 'post',
      icon: 'megaphone',
      title: `${t('MARKET_POST_AD_M')} · ${title().trim()}`,
      note: [cat(), price().trim()].filter(Boolean).join(' · '),
    })
  }

  return (
    <Show when={!form.done()} fallback={<RequestDone request={form.done()!} title={t('MARKET_POST_DONE_M')} />}>
      <div class="market-page">
        <div class="market-blocks">
          <section class="market-block">
            <TextField
              class="is-compact"
              label={t('MARKET_AD_TITLE_M')}
              placeholder={t('MARKET_AD_TITLE_HINT_M')}
              value={title()}
              error={touched() && !title().trim() ? t('MARKET_ERROR_TITLE_M') : undefined}
              onInput={setTitle}
            />
            <div class="market-chips is-wrap">
              <For each={CATEGORIES}>
                {(c) => (
                  <Chip on={cat() === c} onClick={() => setCat(c)}>
                    {c}
                  </Chip>
                )}
              </For>
            </div>
            <TextField class="is-compact" label={t('MARKET_AD_PRICE_M')} placeholder={t('MARKET_AD_PRICE_HINT_M')} value={price()} onInput={setPrice} />
          </section>

          <section class="market-block">
            <h2 class="screen-section-title">{t('MARKET_CONTACT_M')}</h2>
            <ContactFields form={form} address={t('MARKET_AD_AREA_M')} noteLabel={t('MARKET_AD_DESC_M')} />
          </section>
        </div>
        <div class="screen-footer is-bar">
          <Button size="large" class="market-footer-main" disabled={form.sending()} onClick={send}>
            {t('MARKET_POST_AD_SEND_M')}
          </Button>
        </div>
      </div>
    </Show>
  )
}
