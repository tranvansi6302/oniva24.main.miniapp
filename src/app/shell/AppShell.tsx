import { createSignal, Suspense } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { TabBarView, type RootTab } from 'homebooking-design'
import { t } from '@/core/i18n/i18n'
import { tabMenus } from './menu'
import { ShellContext, type TabKey } from './shell-context'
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

/** Khung ngoài: TabBarView của homebooking-design (mỗi tab một Page, vuốt ngang giữa các tab, ?tab= trên URL), thanh tab dạng viên nổi. */
export default function AppShell() {
  const tabs = buildTabs()
  const first = (): TabKey => {
    const k = new URLSearchParams(location.search).get('tab')
    return tabs.some((x) => x.key === k) ? k! : (tabs[0]?.key ?? '')
  }
  const [current, setCurrent] = createSignal<TabKey>(first())

  return (
    <ShellContext.Provider value={{ selectTab: setCurrent }}>
      <TabBarView
        tabs={tabs}
        current={current()}
        onChange={setCurrent}
        bar={(api) => (
          <FloatingTabBar
            tabs={tabs.map((x) => ({
              key: x.key,
              icon: x.icon ?? 'DEMO_DEFAULT_NO_ICON',
              get label() {
                return x.label
              },
            }))}
            current={api.current}
            onPrepare={api.prepare}
            onSelect={api.select}
            onReselect={api.reselect}
          />
        )}
      />
    </ShellContext.Provider>
  )
}
