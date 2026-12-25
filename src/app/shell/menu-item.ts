import type { Component } from 'solid-js'
import type { Route } from 'oniva-design'

/**
 * Menu của mini app, gom tự động từ `src/features/<tên>/manifest.ts`.
 * Thêm một menu = thêm một file manifest trong feature; không sửa shell, không sửa trang chủ.
 *
 *   // features/leave-request/manifest.ts
 *   import { lazy } from 'solid-js'
 *   import { routes } from '@/app/routes'
 *   import { defineMenu } from '@/app/shell/menu-item'
 *   export default defineMenu({
 *     id: 'leave-request', titleKey: 'leaveRequest.title', icon: 'DEMO_NAV_CALENDAR_M', order: 40,
 *     permission: 'leave.view',
 *     open: () => routes.leaveRequests(),        // mục menu mở một màn push
 *     // hoặc: tab: { screen: lazy(() => import('./screens/LeaveRequestListScreen')) }
 *   })
 */
export type MenuItem = {
  /** kebab-case, duy nhất; là key tab trên URL (?tab=) */
  id: string
  /** key i18n của tiêu đề */
  titleKey: string
  /** tên icon trong oniva-design */
  icon: string
  /** nhỏ đứng trước */
  order: number
  /** nhóm hiển thị ở trang chủ (vd. 'hoc-tap', 'tai-chinh'); bỏ trống = nhóm chung */
  group?: string
  /** quyền cần có (xem oniva-kit/auth/permissions); bỏ trống = ai cũng thấy */
  permission?: string | readonly string[]
  /** true = đang tắt: không hiện ở thanh tab / trang chủ (mã giữ nguyên, bỏ dòng này để bật lại) */
  hidden?: boolean
  /** false = đang phát triển: vẫn hiện, mở ra màn "Đang phát triển" */
  ready?: boolean
  /** là tab ở thanh dưới: màn gốc của tab (lazy). `noTitle`: không vẽ tiêu đề lớn (màn tự có header riêng, vd. trang chủ) */
  tab?: {
    screen: Component
    noTitle?: boolean
    /** khung chờ trong lúc tải phần mã của màn (màn lazy), để lần đầu bấm vào tab không thấy khung trắng */
    fallback?: Component
    /** dựng sẵn (tải mã + dữ liệu) ngay khi rảnh sau lúc mở app, kể cả máy yếu: bấm / vuốt tới là có nội dung */
    eager?: boolean
  }
  /** là mục menu (ô trang chủ): mở màn push */
  open?: () => Route
}

export const defineMenu = (m: MenuItem) => m
