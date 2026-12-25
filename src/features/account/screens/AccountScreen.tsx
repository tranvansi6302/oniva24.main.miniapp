import { createMemo, createSignal, For, Show } from 'solid-js'
import { toast, useStack } from 'oniva-design'
import { createQuery } from 'oniva-kit/cache/query'
import Alert from '@/shared/ui/Alert'
import ListSection from '@/shared/ui/ListSection'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import type { RouteTo } from '@/shared/ui/route-link'
import { routes } from '@/app/routes'
import { clearSession, session } from '@/core/auth/session'
import { env } from '@/core/config/env'
import { locale, t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { getMyProfile, myProfileKey } from '@/shared/user/api'
import AccountHero from '@/features/account/components/AccountHero'
import AccountMenuItem from '@/features/account/components/AccountMenuItem'
import LanguageSheet from '@/features/account/components/LanguageSheet'
import { LANGUAGES } from '@/features/account/constants'
import { onProfileChanged } from '@/features/account/state'
import '@/features/account/account.css'

type MenuEntry = { icon: string; labelKey: string; to?: RouteTo; isLanguage?: boolean; requiresAuth?: boolean }

/** Menu của tab Tài khoản (cố định trong app). `requiresAuth`: chỉ hiện khi đã đăng nhập. */
const MENUS: { titleKey: string; items: MenuEntry[] }[] = [
  {
    titleKey: 'ACCOUNT_SECTION_ACCOUNT_M',
    items: [
      { icon: 'user', labelKey: 'ACCOUNT_PROFILE_TITLE_M', to: () => routes.profile(), requiresAuth: true },
      { icon: 'lock', labelKey: 'ACCOUNT_CHANGE_PASSWORD_TITLE_M', to: () => routes.changePassword(), requiresAuth: true },
      { icon: 'map-pin', labelKey: 'ACCOUNT_ADDRESS_BOOK_TITLE_M', to: () => routes.addressBook(), requiresAuth: true },
    ],
  },
  {
    titleKey: 'ACCOUNT_SECTION_SUPPORT_M',
    items: [
      { icon: 'file-text', labelKey: 'ACCOUNT_PRIVACY_TITLE_M', to: () => routes.terms() },
      { icon: 'globe', labelKey: 'ACCOUNT_LANGUAGE_TITLE_M', isLanguage: true },
    ],
  },
]

/**
 * Tab Tài khoản. Khách: đầu trang "Bạn chưa đăng nhập" (Đăng nhập / Đăng ký ngay) + mục công khai.
 * Đã đăng nhập: đầu trang hồ sơ, đủ các nhóm menu, nút Đăng xuất.
 */
export default function AccountScreen() {
  const stack = useStack()
  const profile = createQuery(
    () => !!session() && myProfileKey(),
    () => getMyProfile(),
  )
  onProfileChanged(() => profile.refetch())

  const [languageOpen, setLanguageOpen] = createSignal(false)
  const [askLogout, setAskLogout] = createSignal(false)
  const [askRemove, setAskRemove] = createSignal(false)

  const name = () => profile.data()?.fullName || session()?.user?.name || t('ACCOUNT_NO_NAME_M')
  const contact = () => profile.data()?.phone || profile.data()?.email || session()?.user?.email || ''
  const languageName = () => t(LANGUAGES.find((l) => l.id === locale())?.nameKey ?? 'ACCOUNT_LANGUAGE_VI_M')

  const visibleGroups = createMemo(() => {
    const loggedIn = !!session()
    return MENUS.map((g) => ({ title: t(g.titleKey), items: g.items.filter((x) => loggedIn || !x.requiresAuth) })).filter((g) => g.items.length > 0)
  })

  const logout = async () => {
    await withOverlayLoading(() => clearSession())
    toast('success', t('ACCOUNT_LOGGED_OUT_M'))
  }

  return (
    <PullToRefresh sources={[profile]}>
      <div class="account">
        <AccountHero loggedIn={!!session()} name={name()} contact={contact()} avatar={profile.data()?.avatar || session()?.user?.avatar} />

        <div class="account-body">
          <For each={visibleGroups()}>
            {(group) => (
              <section class="account-section">
                <h2 class="account-section-title">{group.title}</h2>
                <ListSection class="account-menu">
                  <For each={group.items}>
                    {(item) => (
                      <AccountMenuItem
                        icon={item.icon}
                        label={t(item.labelKey)}
                        value={item.isLanguage ? languageName() : undefined}
                        to={item.to}
                        onClick={item.isLanguage ? () => setLanguageOpen(true) : undefined}
                      />
                    )}
                  </For>
                </ListSection>
              </section>
            )}
          </For>

          <Show when={session()}>
            <div class="account-actions">
              <ListSection class="account-menu account-logout">
                <AccountMenuItem icon="logout" label={t('ACCOUNT_LOGOUT_M')} onClick={() => setAskLogout(true)} />
                <AccountMenuItem icon="trash" label={t('ACCOUNT_REMOVE_ACCOUNT_M')} onClick={() => setAskRemove(true)} />
              </ListSection>
            </div>
          </Show>

          <p class="account-version">{t('ACCOUNT_APP_VERSION_M', { version: env.appVersion })}</p>
        </div>

        <LanguageSheet visible={languageOpen()} onClose={() => setLanguageOpen(false)} />
        <Alert
          visible={askRemove()}
          icon="trash"
          title={t('ACCOUNT_REMOVE_ACCOUNT_TITLE_M')}
          message={t('ACCOUNT_REMOVE_ACCOUNT_DESC_M')}
          actions={[
            { text: t('COMMON_CANCEL_M'), style: 'cancel' },
            { text: t('COMMON_CONFIRM_M'), style: 'destructive' },
          ]}
          onAction={(i) => {
            setAskRemove(false)
            if (i === 1) stack.push(routes.deleteAccount())
          }}
          onClose={() => setAskRemove(false)}
        />
        <Alert
          visible={askLogout()}
          icon="logout"
          title={t('ACCOUNT_LOGOUT_CONFIRM_TITLE_M')}
          actions={[
            { text: t('COMMON_CANCEL_M'), style: 'cancel' },
            { text: t('COMMON_CONFIRM_M'), style: 'destructive' },
          ]}
          onAction={(i) => {
            setAskLogout(false)
            if (i === 1) void logout()
          }}
          onClose={() => setAskLogout(false)}
        />
      </div>
    </PullToRefresh>
  )
}
