import { lazy } from 'solid-js'
import { defineMenu } from '@/app/shell/menu-item'

/** Tab Hoạt động: lịch đặt sắp tới, đã xong, đã huỷ. */
export default defineMenu({
  id: 'activity',
  titleKey: 'DEMO_TAB_ACTIVITY_M_M',
  icon: 'DEMO_NAV_ACTIVITY_M',
  order: 40,
  tab: { screen: lazy(() => import('./screens/ActivityScreen')), noTitle: true },
})
