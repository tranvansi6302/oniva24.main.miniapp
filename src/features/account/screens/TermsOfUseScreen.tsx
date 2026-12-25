import { t } from '@/core/i18n/i18n'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

/** Điều khoản sử dụng: chưa có nội dung. */
export default function TermsOfUseScreen() {
  return (
    <div class="screen">
      <p class="account-terms-empty">{t('ACCOUNT_TERMS_EMPTY_M')}</p>
    </div>
  )
}
