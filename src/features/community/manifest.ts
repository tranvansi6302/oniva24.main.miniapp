import { lazy } from 'solid-js'
import { defineMenu } from '@/app/shell/menu-item'

/** Tab Cộng đồng: ĐANG TẮT (`hidden`): bảng tin vẫn còn mã. Bật lại: bỏ `hidden` (và đặt `SHOW_COMMUNITY = true` ở HomeLayoutB). */
export default defineMenu({
  id: 'community',
  titleKey: 'COMMUNITY_TAB_M',
  icon: 'DEMO_NAV_COMMUNITY_M',
  order: 20,
  hidden: true,
  tab: { screen: lazy(() => import('./screens/CommunityTabScreen')), noTitle: true },
})
