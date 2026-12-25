import { lazy } from 'solid-js'
import { defineMenu } from '@/app/shell/menu-item'

/** Tab Thông báo: hai nhóm Tin nhắn / Thông báo; phải đăng nhập mới xem (AppShell: LOGIN_TABS). */
export default defineMenu({
  id: 'inbox',
  titleKey: 'INBOX_TAB_M',
  icon: 'bell',
  order: 20,
  tab: { screen: lazy(() => import('./screens/InboxScreen')), noTitle: true },
})
