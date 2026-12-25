// CSS của app trước: khai báo thứ tự layer (reset < oniva < ui) để CSS thư viện nạp sau vẫn đúng layer
import '@/app/styles/global.css'
import '@/app/styles/tokens.css'
import '@/app/styles/popup.css'
import { render } from 'solid-js/web'
import { setupHost } from 'oniva-kit/native/setup'
import App from '@/app/App'
import { preloadScreens } from '@/app/routes'
import { tabMenus } from '@/app/shell/menu'
import { env } from '@/core/config/env'
import { initLangs, initLocale } from '@/core/i18n/i18n'
import { initSession, watchHostSession } from '@/core/auth/session'
import { disablePageZoom } from '@/core/native/no-zoom'
import { checkCacheVersion } from '@/core/cache/cache-version'
import { startBackgroundSync } from '@/core/cache/background-sync'
import { initConfigIcons } from '@/core/icons/config-icons'
import { registerAppIcons } from '@/core/icons/app-icons'

// icon nét bổ sung của app (map-pin, star-fill, chevron-right…): đăng ký trước lần vẽ đầu
registerAppIcons()

// tắt zoom trang (chụm, chạm hai lần) như app native; zoom khi chạm ô nhập trên iOS: giữ chữ ô ≥ 16px
disablePageZoom()

// nối host SuperApp vào oniva-design trước lần vẽ đầu: rung, nút Back của host, vùng an toàn, bàn phím (oniva-kit/native/setup)
setupHost()

// bản debug cử chỉ (VITE_GESTURE_DEBUG=1): khung ghi sự kiện chạm trên màn; bản thường bỏ hẳn nhánh này
if (import.meta.env.VITE_GESTURE_DEBUG === '1') void import('@/app/debug/gesture-debug').then((m) => m.startGestureDebug())

const start = async () => {
  // dữ liệu giả: chỉ khi dev + VITE_API_MOCK=true; bản build bỏ hẳn nhánh này
  if (import.meta.env.DEV && env.apiMock) await (await import('@/app/mocks')).loadMocks()
  // ngôn ngữ (SuperApp → lần chọn trước) và bản dịch của server (bản lưu dùng ngay, bản mới tải nền bằng worker)
  void initLocale()
  // bản dịch + icon / ảnh do server cấu hình: nạp bản đã lưu trong máy rồi vẽ ngay, KHÔNG chờ server; bản mới tải nền, về là tự thay
  await Promise.all([initLangs(), initConfigIcons()])
  // cập nhật ngầm 5 phút một lần (icon, ảnh, bản dịch) khi app đang hiện, không cần thoát app
  startBackgroundSync()
  // mở app là đọc lại phiên đã lưu (SuperApp: getUserInfo; ngoài SuperApp: localStorage), không xoá phiên ở đây
  // native báo phiên đổi (WebView khác làm mới token, mở khoá, đăng xuất) → đọc lại, không cầm token cũ
  watchHostSession()
  await initSession()
  // bản lưu dữ liệu màn hình khác dạng với bản app này thì xoá trước khi màn đọc
  checkCacheVersion()
  render(() => <App />, document.getElementById('root')!)
  // mã các màn push: tải sẵn khi máy rảnh (sau lần vẽ đầu, không tranh với khởi động), lần đầu mở màn trượt vào là có nội dung
  // mã các tab (màn tab lazy): tải ngay, để lần vuốt / bấm sang tab đầu tiên không gặp trang trống chờ tải
  tabMenus().forEach((m) => void (m.tab?.screen as unknown as { preload?: () => Promise<unknown> } | undefined)?.preload?.()?.catch(() => undefined))
  if ('requestIdleCallback' in window) requestIdleCallback(preloadScreens, { timeout: 2000 })
  else setTimeout(preloadScreens, 1200)
}

void start()
