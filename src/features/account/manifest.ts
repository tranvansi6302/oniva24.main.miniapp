import { lazy } from 'solid-js'
import { defineMenu } from '@/app/shell/menu-item'

/** Tab Tài khoản: đầu trang (khách hoặc hồ sơ) + menu (hồ sơ, mật khẩu, sổ địa chỉ, thông báo, trợ giúp, chính sách, ngôn ngữ) + đăng xuất / xóa tài khoản. */
export default defineMenu({
  id: 'account',
  titleKey: 'DEMO_TAB_ACCOUNT_M_M',
  icon: 'DEMO_NAV_PROFILE_M',
  order: 50,
  // màn tự vẽ đầu trang (nền kéo lên dưới thanh trên), nên bỏ tiêu đề lớn
  tab: { screen: lazy(() => import('./screens/AccountScreen')), noTitle: true },
})
