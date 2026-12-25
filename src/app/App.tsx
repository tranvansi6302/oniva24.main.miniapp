import { NavStack, Toaster } from 'oniva-design'
import { slide } from 'oniva-design/core'
import { t } from '@/core/i18n/i18n'
import LoadingOverlay from '@/shared/ui/LoadingOverlay'
import AppShell from '@/app/shell/AppShell'
import SessionWatcher from '@/app/shell/SessionWatcher'
import { isNativeBack } from './native-back'
import { resolveRoute } from './routes'
import '@/app/styles/app.css'

/**
 * Trượt kiểu iOS, nhanh hơn mặc định một chút (0.42 s → 0.34 s): mở / quay lại màn dứt khoát như native.
 * Màn bên dưới ĐỨNG YÊN và KHÔNG tối đi: gắn transform cho cả trang dưới lúc vừa chạm mép buộc WebView tách nó thành lớp GPU
 * mới và vẽ lại cả trang ngay khung hình đầu → giật. Lớp tối (oniva-nav-dim) vẫn hiện trong lúc trượt nhưng trong suốt hẳn
 * (opacity 0, trình duyệt không vẽ gì): chỉ để chặn chạm màn dưới tới khi trượt xong (app.css).
 */
const PUSH: typeof slide = {
  ...slide,
  response: 0.34,
  // TẠM TẮT vuốt mép trái để quay lại; bật lại: xoá dòng `gesture: null` (kế thừa `slide.gesture` = 'edge')
  gesture: null,
  apply: (top, below, dim, t, w) => {
    // vuốt mép của iOS đã chạy hiệu ứng lùi rồi: đóng ngay, không trượt thêm lần nữa (native-back.ts)
    top.style.transform = `translate3d(${(isNativeBack() ? 1 : 1 - t) * w}px, 0, 0)`
    below.style.transform = ''
    dim.style.visibility = t > 0 ? 'visible' : 'hidden'
    dim.style.opacity = '0'
  },
}

/**
 * Một NavStack cho cả app: khung chính (thanh tab dưới) luôn hiện, không cần đăng nhập để vào. Màn đăng nhập chỉ hiện khi bấm tab Tài khoản
 * lúc chưa có phiên (features/auth); đăng ký là màn push từ đó. Hết phiên thì đóng mọi màn đang mở (SessionWatcher).
 */
export default function App() {
  return (
    <NavStack
      // mọi nền tảng trượt kiểu iOS: Android mặc định là material (màn trên mờ dần khi quay lại → nhìn nhoè, phải vẽ chồng hai lớp
      // trong suốt mỗi khung); trượt ngang chỉ đổi transform, hai màn luôn đặc và sắc nét
      transition={PUSH}
      rootTitle={t('DEMO_TAB_HOME_M_M')}
      resolve={resolveRoute}
      overlays={
        <>
          <LoadingOverlay />
          <Toaster />
        </>
      }
    >
      <SessionWatcher />
      <AppShell />
    </NavStack>
  )
}
