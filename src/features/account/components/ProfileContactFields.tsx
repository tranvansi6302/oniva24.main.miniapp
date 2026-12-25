import Mail from 'lucide-solid/icons/mail'
import Pencil from 'lucide-solid/icons/pencil'
import Phone from 'lucide-solid/icons/phone'
import LinkButton from '@/shared/ui/LinkButton'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import '@/features/account/account.css'

/** Số điện thoại (đã xác thực) và email của hồ sơ: chỉ đọc, đổi qua màn riêng có mã OTP. */
export default function ProfileContactFields(p: { phone: string; email: string }) {
  return (
    <>
      <div class="account-contact-item">
        <span class="account-contact-icon" aria-hidden="true">
          <Phone size={18} strokeWidth={1.75} />
        </span>
        <div class="account-contact-copy">
          <span class="account-field-label">{t('ACCOUNT_PHONE_M')}</span>
          <span class="account-contact-data">{p.phone || '—'}</span>
        </div>
        <LinkButton to={() => routes.changePhone()}>
          <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
          {t('ACCOUNT_CHANGE_M')}
        </LinkButton>
      </div>

      <div class="account-contact-item">
        <span class="account-contact-icon" aria-hidden="true">
          <Mail size={18} strokeWidth={1.75} />
        </span>
        <div class="account-contact-copy">
          <span class="account-field-label">{t('ACCOUNT_EMAIL_M')}</span>
          <span class="account-contact-data">{p.email || '—'}</span>
        </div>
        <LinkButton to={() => routes.changeEmail()}>
          <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
          {t('ACCOUNT_CHANGE_M')}
        </LinkButton>
      </div>
    </>
  )
}
