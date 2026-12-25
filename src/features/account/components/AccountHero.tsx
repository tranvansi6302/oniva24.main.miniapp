import { Show } from 'solid-js'
import BadgeCheck from 'lucide-solid/icons/badge-check'
import Avatar from '@/shared/ui/Avatar'
import Button from '@/shared/ui/Button'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import '@/features/account/account.css'

/**
 * Đầu tab Tài khoản: hồ sơ căn giữa trên nền chuyển màu xuống xám.
 * Khách: "Bạn chưa đăng nhập" + hai nút Đăng nhập / Đăng ký ngay.
 */
export default function AccountHero(p: { loggedIn: boolean; name: string; contact: string; avatar?: string }) {
  return (
    <header class="account-hero">
      <div class="account-user">
        <Avatar src={p.loggedIn ? p.avatar : undefined} size={80} />
        <div class="account-user-text">
          <Show
            when={p.loggedIn}
            fallback={
              <>
                <h2 class="account-user-name">{t('ACCOUNT_NOT_LOGGED_IN_TITLE_M')}</h2>
                <p class="account-user-sub">{t('ACCOUNT_GUEST_DESC_M')}</p>
              </>
            }
          >
            <h2 class="account-user-name">
              {p.name}
              <BadgeCheck class="account-user-check" size={20} strokeWidth={2} aria-hidden="true" />
            </h2>
            <p class="account-user-sub">{p.contact || t('ACCOUNT_MEMBER_M')}</p>
          </Show>
        </div>
      </div>
      <Show when={!p.loggedIn}>
        <div class="account-hero-actions">
          <Button size="large" block gradient to={() => routes.login()}>
            {t('AUTH_LOGIN_BUTTON_M')}
          </Button>
          <Button size="large" block variant="outline" to={() => routes.register()}>
            {t('ACCOUNT_REGISTER_M')}
          </Button>
        </div>
      </Show>
    </header>
  )
}
