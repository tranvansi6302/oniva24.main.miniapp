import { createEffect, createSignal, on, Suspense } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { TabBarView, useStack, type RootTab } from 'oniva-design'
import { routes } from '@/app/routes'
import { session } from '@/core/auth/session'
import { setAfterLogin } from '@/shared/auth/after-login'
import { t } from '@/core/i18n/i18n'
import { tabMenus } from './menu'
import { requestedTab, ShellContext, type TabKey } from './shell-context'
import BookSheet from './BookSheet'
import ComingSoon from './ComingSoon'
import FloatingTabBar from './FloatingTabBar'

/**
 * Tab ở thanh dưới dựng từ manifest của các feature (`features/<tên>/manifest.ts` có `tab`), xếp theo `order`, lọc theo quyền.
 * Thêm / bớt tab: sửa manifest, không sửa file này.
 * Danh sách tab tính một lần lúc mở khung: quyền phải nạp xong trước khi dựng AppShell.
 */
const buildTabs = (): RootTab[] =>
  tabMenus().map((m) => ({
    key: m.id,
    icon: m.icon,
    // màn tự có header: bỏ tiêu đề lớn, thanh trên để trống (chừa chỗ cho nút của SuperApp)
    ...(m.tab?.noTitle ? { large: false, title: '' } : {}),
    eager: m.tab?.eager,
    // getter: đổi ngôn ngữ thì nhãn đổi theo mà không dựng lại tab
    get label() {
      return t(m.titleKey)
    },
    render: () =>
      m.ready === false ? (
        <ComingSoon />
      ) : (
        // màn lazy: trong lúc tải phần mã hiện khung chờ của tab (nếu có) thay vì khung trắng
        <Suspense fallback={m.tab!.fallback ? <Dynamic component={m.tab!.fallback} /> : undefined}>
          <Dynamic component={m.tab!.screen} />
        </Suspense>
      ),
  }))

// khách không xem được các tab này
const LOGIN_TABS: TabKey[] = ['activity', 'inbox', 'account']
// tab Đặt lịch và Cộng đồng không có nội dung riêng: Đặt lịch mở sheet chọn loại, Cộng đồng mở màn phủ cả thanh tab
const BOOKING_TAB: TabKey = 'booking'
const ACTION_TABS: TabKey[] = [BOOKING_TAB, 'community']

/** Khung ngoài: TabBarView của oniva-design (mỗi tab một Page, đã tắt vuốt ngang, ?tab= trên URL), thanh tab dạng viên nổi. */
export default function AppShell() {
  const tabs = buildTabs()
  const first = (): TabKey => {
    const k = new URLSearchParams(location.search).get('tab')
    return tabs.some((x) => x.key === k) ? k! : (tabs[0]?.key ?? '')
  }
  const [current, setCurrent] = createSignal<TabKey>(first())

  // khách không có màn Hoạt động / Tài khoản: bấm tới là mở đăng nhập; đăng nhập xong mới chuyển sang đúng tab
  const stack = useStack()
  let wanted: TabKey | undefined
  const needsLogin = (key: TabKey) => LOGIN_TABS.includes(key) && !session()
  const openLogin = (key: TabKey) => {
    wanted = key
    setAfterLogin()
    stack.push(routes.login())
  }
  createEffect(
    on([current, () => !!session()], ([key, loggedIn], prev) => {
      if (loggedIn) {
        if (wanted) setCurrent(wanted)
        wanted = undefined
      } else if (LOGIN_TABS.includes(key)) {
        setCurrent(tabs[0]?.key ?? '')
        // đổi tab mới mở đăng nhập; vừa đăng xuất (vẫn ở tab này) thì chỉ về trang chủ
        if (prev && prev[0] !== key) openLogin(key)
      }
    }),
  )
  const [booking, setBooking] = createSignal(false)
  const openAction = (key: TabKey) => (key === BOOKING_TAB ? setBooking(true) : stack.push(routes.community()))
  // ?tab=booking|community / selectTab: trả về tab đang đứng rồi mở sheet / màn
  createEffect(
    on(current, (key, prev) => {
      if (!ACTION_TABS.includes(key)) return
      setCurrent(prev && !ACTION_TABS.includes(prev) ? prev : (tabs[0]?.key ?? ''))
      openAction(key)
    }),
  )
  const select = (key: TabKey, selectTab: (key: TabKey) => void) => {
    if (ACTION_TABS.includes(key)) openAction(key)
    else if (needsLogin(key)) openLogin(key)
    else selectTab(key)
  }
  createEffect(
    on(
      requestedTab,
      (r) => {
        if (r && tabs.some((x) => x.key === r.key)) setCurrent(r.key)
      },
      { defer: true },
    ),
  )

  return (
    <ShellContext.Provider value={{ selectTab: setCurrent }}>
      <TabBarView
        swipe={false}
        tabs={tabs}
        current={current()}
        onChange={setCurrent}
        bar={(api) => (
          <FloatingTabBar
            tabs={tabs.map((x) => ({
              key: x.key,
              icon: x.icon ?? 'DEMO_DEFAULT_NO_ICON',
              raised: x.key === BOOKING_TAB,
              get label() {
                return x.label
              },
            }))}
            current={api.current}
            onPrepare={api.prepare}
            onSelect={(key) => select(key, api.select)}
            onReselect={api.reselect}
          />
        )}
      />
      <BookSheet visible={booking()} onClose={() => setBooking(false)} />
    </ShellContext.Provider>
  )
}
