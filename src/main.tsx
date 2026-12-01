// CSS của app trước: khai báo thứ tự layer (reset < homebooking < ui) để CSS thư viện nạp sau vẫn đúng layer
import '@/app/styles/global.css'
import '@/app/styles/tokens.css'
import '@/app/styles/popup.css'
import { render } from 'solid-js/web'
import { setupHost } from 'homebooking-kit/native/setup'
import App from '@/app/App'
import { preloadScreens } from '@/app/routes'
import { tabMenus } from '@/app/shell/menu'
import { env } from '@/core/config/env'
import { initLangs, initLocale, saveBootTexts } from '@/core/i18n/i18n'
import { initSession, watchHostSession } from '@/core/auth/session'
import { disablePageZoom } from '@/core/native/no-zoom'
import { checkCacheVersion } from '@/core/cache/cache-version'
import { startBackgroundSync } from '@/core/cache/background-sync'
import { initConfigIcons } from '@/core/icons/config-icons'

// tắt zoom trang (chụm, chạm hai lần) như app native; zoom khi chạm ô nhập trên iOS: giữ chữ ô ≥ 16px
disablePageZoom()

// nối host SuperApp vào homebooking-design trước lần vẽ đầu: rung, nút Back của host, vùng an toàn, bàn phím (homebooking-kit/native/setup)
setupHost()

// bản debug cử chỉ (VITE_GESTURE_DEBUG=1): khung ghi sự kiện chạm trên màn; bản thường bỏ hẳn nhánh này
if (import.meta.env.VITE_GESTURE_DEBUG === '1') void import('@/app/debug/gesture-debug').then((m) => m.startGestureDebug())

const start = async () => {
  // dữ liệu giả: chỉ khi dev + VITE_API_MOCK=true; bản build bỏ hẳn nhánh này
  if (import.meta.env.DEV && env.apiMock) await (await import('@/app/mocks')).loadMocks()
  // ngôn ngữ (SuperApp → lần chọn trước) và bản dịch của server (bản lưu dùng ngay, bản mới tải nền bằng worker)
  void initLocale()
  // bản dịch + icon / ảnh do server cấu hình (GET /common/Lang, /common/ConfigIcon/public): nạp bản đã lưu, hỏi server song song và chờ ngắn (tối đa ~0,7s)
  // để vẽ lần đầu bằng bản mới nhất nếu server kịp trả lời; chậm hơn thì vẽ bản đã lưu, bản mới tự thay sau
  await Promise.all([initLangs(), initConfigIcons()])
  // chữ của khung vẽ sẵn: lưu bản dịch đang dùng để lần mở sau khung hiện đúng chữ mới (không hiện chữ cũ lúc build rồi mới đổi)
  saveBootTexts([...document.querySelectorAll('#boot [data-boot-t]')].map((e) => e.getAttribute('data-boot-t')!))
  // cập nhật ngầm 5 phút một lần (icon, ảnh, bản dịch) khi app đang hiện, không cần thoát app
  startBackgroundSync()
  // Back từ mini app vai trò có thể tạo WebView Main mới trong cùng lần dùng app. Không xoá phiên ở đây:
  // host quản lý phiên khi thoát hẳn app; trình duyệt dùng sessionStorage và tự mất phiên khi đóng tab.
  // native báo phiên đổi (WebView khác làm mới token, mở khoá, đăng xuất) → đọc lại, không cầm token cũ
  watchHostSession()
  await initSession()
  // bản lưu dữ liệu màn hình khác dạng với bản app này thì xoá trước khi màn đọc
  checkCacheVersion()
  render(() => <App />, document.getElementById('root')!)
  // gỡ khung vẽ sẵn trong index.html (boot-shell.html) sau khi ảnh của app đã giải mã xong (tối đa 400ms): gỡ sớm thì ảnh thật chưa vẽ kịp, lộ chớp
  const imgs = [...document.querySelectorAll<HTMLImageElement>('#root img[src]')]
  await Promise.race([Promise.all(imgs.map((i) => i.decode().catch(() => undefined))), new Promise((r) => setTimeout(r, 400))])
  document.getElementById('boot')?.remove()
  // mã các màn push: tải sẵn khi máy rảnh (sau lần vẽ đầu, không tranh với khởi động), lần đầu mở màn trượt vào là có nội dung
  // mã các tab (màn tab lazy): tải ngay, để lần vuốt / bấm sang tab đầu tiên không gặp trang trống chờ tải
  tabMenus().forEach((m) => void (m.tab?.screen as unknown as { preload?: () => Promise<unknown> } | undefined)?.preload?.()?.catch(() => undefined))
  if ('requestIdleCallback' in window) requestIdleCallback(preloadScreens, { timeout: 2000 })
  else setTimeout(preloadScreens, 1200)
}

void start()
