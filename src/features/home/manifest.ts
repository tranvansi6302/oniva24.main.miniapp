import { defineMenu } from '@/app/shell/menu-item'
import HomeScreen from './screens/HomeScreen'

/** Tab Trang chủ: tab đầu nên import thẳng (nằm trong JS khởi động). */
export default defineMenu({
  id: 'home',
  titleKey: 'DEMO_TAB_HOME_M_M',
  icon: 'DEMO_NAV_HOME_M',
  order: 10,
  tab: { screen: HomeScreen, noTitle: true },
})
