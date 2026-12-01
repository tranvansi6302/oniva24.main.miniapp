import { lazy } from 'solid-js'
import { defineMenu } from '@/app/shell/menu-item'

/** Tab Cài đặt: ngôn ngữ. Màn tự vẽ tiêu đề nhỏ trên thanh trên. */
export default defineMenu({
  id: 'settings',
  titleKey: 'DEMO_TAB_SETTINGS_M',
  icon: 'DEMO_NAV_ACCOUNT_M',
  order: 90,
  tab: { screen: lazy(() => import('./screens/SettingsScreen')), noTitle: true },
})
