import { lazy, Show, type Component } from 'solid-js'
import { useStack, type Route, type RouteParams } from 'homebooking-design'
import Icon from '@/shared/ui/Icon'
import { t } from '@/core/i18n/i18n'

/**
 * Mọi màn push được khai báo ở đây (màn tab nằm ở app/shell/AppShell.tsx).
 * NavStack ghi stack lên URL (#/notice~id=5), tải lại trang thì `resolveRoute` dựng lại đúng màn.
 *
 * Thêm màn mới (hoặc `pnpm gen screen <feature> <TênScreen>` rồi sửa):
 *   1. khai báo màn ở nhóm "màn" bằng `screen(() => import(...))` (không dùng thẳng `lazy`)
 *   2. thêm hàm vào `routes`, truyền màn vào `page` để NavStack chờ mã màn tải xong rồi mới trượt
 *   3. thêm dòng vào `RESOLVERS` để mở thẳng được qua URL
 * Mở màn từ feature khi bấm: `<ListItem to={() => routes.noticeDetail(id)} />` (Button / LinkButton / MenuTile cũng có `to`),
 * nút tự làm thì `{...stack.link(() => routes.noticeDetail(id))}`; `stack.push` chỉ khi mở sau một việc khác (đăng nhập xong…).
 */

// ---- màn (mỗi màn một chunk, tải sẵn lúc máy rảnh bằng preloadScreens) ----
type Screen = { preload: () => Promise<unknown> }
const SCREEN_LOADERS: (() => Promise<unknown>)[] = []
/** Màn tải chậm (lazy) có ghi danh: preloadScreens() tải sẵn mã của mọi màn đã khai báo. */
export const screen = <P extends object>(load: () => Promise<{ default: Component<P> }>) => {
  const C = lazy(load)
  SCREEN_LOADERS.push(load)
  return C
}


/**
 * Tải sẵn mã của mọi màn push khi máy rảnh sau lần vẽ đầu (main.tsx). Lần đầu mở màn khỏi chờ tải chunk: không còn
 * cảnh màn trống trượt vào rồi nội dung mới hiện giữa chừng (nháy trắng, khựng).
 */
// gọi thẳng import(), không qua lazy.preload(): lazy giữ lại promise lỗi, tải sẵn hỏng (mạng) thì lúc bấm mở màn không thử lại được
export const preloadScreens = () => SCREEN_LOADERS.forEach((load) => void load().catch(() => undefined))

/** Nút Home bên phải thanh trên: chỉ ở màn lồng từ cấp 2 trở đi. */
function HomeButton(p: { index: number }) {
  const stack = useStack()
  return (
    <Show when={p.index > 1}>
      <button type="button" class="app-nav-home" aria-label={t('common.home')} onClick={() => stack.popToRoot()}>
        <Icon name="DEMO_NAV_HOME_M" size={22} color="currentColor" />
      </button>
    </Show>
  )
}

/**
 * Màn thường: tiêu đề nhỏ, chỉ mũi tên quay lại, nút Home từ cấp 2.
 * `screen` (màn khai báo bằng `screen()`): NavStack chờ mã của màn (tối đa ~300 ms) rồi mới trượt vào.
 */
export const page = (key: string, title: string, screen: Screen, render: Route['render'], extra?: Partial<Route>): Route => ({
  key,
  title,
  large: false,
  backLabel: false,
  right: (index) => <HomeButton index={index} />,
  preload: screen.preload,
  render,
  ...extra,
})

export const routes = {}

/** key trên URL → route. Thiếu tham số bắt buộc thì trả undefined (NavStack bỏ qua màn đó). */
const RESOLVERS: Record<string, (p: RouteParams) => Route | undefined> = {}

export const resolveRoute = (key: string, params: RouteParams): Route | undefined => RESOLVERS[key]?.(params)
