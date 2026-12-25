import { lazy } from 'solid-js'
import { defineMenu } from '@/app/shell/menu-item'

/** Tab Đặt lịch: chọn dịch vụ, ngày, giờ, địa chỉ. */
export default defineMenu({
  id: 'booking',
  titleKey: 'DEMO_TAB_BOOKING_M_M',
  icon: 'DEMO_NAV_CALENDAR_M',
  order: 30,
  tab: { screen: lazy(() => import('./screens/BookingScreen')), noTitle: true },
})
