import { For, Show } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import {
  COMPANY_NAME,
  HOTLINE_DISPLAY,
  POLICY_SECTIONS,
  POLICY_THANKS_BODY,
  POLICY_THANKS_TITLE,
  POLICY_UPDATED_AT,
  SUPPORT_ADDRESS,
  SUPPORT_EMAIL,
  WEBSITE,
} from '@/features/account/constants'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

/** Điều khoản & chính sách: bài Chính sách bảo mật tĩnh (nội dung tiếng Việt, trong constants.ts). */
export default function TermsScreen() {
  return (
    <div class="screen account-policy">
      <article class="account-policy-article">
        <header class="account-policy-header">
          <span class="account-policy-updated">{t('ACCOUNT_POLICY_UPDATED_AT_M', { date: POLICY_UPDATED_AT })}</span>
        </header>
        <For each={POLICY_SECTIONS}>
          {(s) => (
            <section class="account-policy-section">
              <h3 class="account-policy-section-title">{s.title}</h3>
              <For each={s.paragraphs}>{(text) => <p class="account-policy-text">{text}</p>}</For>
              <For each={s.subsections}>
                {(sub) => (
                  <div class="account-policy-sub">
                    <h4 class="account-policy-sub-title">{sub.title}</h4>
                    <p class="account-policy-text">{sub.body}</p>
                  </div>
                )}
              </For>
              <Show when={s.items}>
                <ul class="account-policy-list">
                  <For each={s.items}>{(item) => <li>{item}</li>}</For>
                </ul>
              </Show>
              <Show when={s.contact}>
                <dl class="account-policy-contact">
                  <dt>Đơn vị phát triển</dt>
                  <dd>{COMPANY_NAME}</dd>
                  <dt>Địa chỉ thuế</dt>
                  <dd>{SUPPORT_ADDRESS}</dd>
                  <dt>Email hỗ trợ</dt>
                  <dd>{SUPPORT_EMAIL}</dd>
                  <dt>Hotline hỗ trợ</dt>
                  <dd>{HOTLINE_DISPLAY}</dd>
                  <dt>Website</dt>
                  <dd>{WEBSITE}</dd>
                </dl>
              </Show>
            </section>
          )}
        </For>
        <p class="account-policy-text account-policy-thanks">
          {POLICY_THANKS_TITLE} {POLICY_THANKS_BODY}
        </p>
      </article>
    </div>
  )
}
