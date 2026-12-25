import { lazy, Show, type Component } from 'solid-js'
import { useStack, type Route, type RouteParams } from 'oniva-design'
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
      <button type="button" class="app-nav-home" aria-label={t('COMMON_HOME_M')} onClick={() => stack.popToRoot()}>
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

/** Màn có chân dính đáy (`.screen-footer`): bỏ phần đệm đáy mặc định của NavStack. */
const WITH_FOOTER: Partial<Route> = { bottomInset: '0px' }

// ---- màn ----
const LoginScreen = screen(() => import('@/features/auth/screens/LoginScreen'))
const RegisterScreen = screen(() => import('@/features/auth/screens/RegisterScreen'))
const ActivateOtpScreen = screen(() => import('@/features/auth/screens/ActivateOtpScreen'))
const ForgotPasswordScreen = screen(() => import('@/features/auth/screens/ForgotPasswordScreen'))
const ResetOtpScreen = screen(() => import('@/features/auth/screens/ResetOtpScreen'))
const PendingScreen = screen(() => import('@/features/home/screens/PendingScreen'))
const CommunityScreen = screen(() => import('@/features/community/screens/CommunityScreen'))
const SavedPostsScreen = screen(() => import('@/features/community/screens/SavedPostsScreen'))
const MarketListScreen = screen(() => import('@/features/market/screens/MarketListScreen'))
const MarketDetailScreen = screen(() => import('@/features/market/screens/MarketDetailScreen'))
const PostAdScreen = screen(() => import('@/features/market/screens/PostAdScreen'))
const TripScreen = screen(() => import('@/features/market/screens/TripScreen'))
const FoodListScreen = screen(() => import('@/features/market/screens/FoodListScreen'))
const ServicesScreen = screen(() => import('@/features/services/screens/ServicesScreen'))
const SearchScreen = screen(() => import('@/features/services/screens/SearchScreen'))
const CategoryDetailScreen = screen(() => import('@/features/services/screens/CategoryDetailScreen'))
const ServiceDetailScreen = screen(() => import('@/features/services/screens/ServiceDetailScreen'))
const PartnerServicesScreen = screen(() => import('@/features/partner/screens/PartnerServicesScreen'))
const PartnerDetailScreen = screen(() => import('@/features/partner/screens/PartnerDetailScreen'))
const PartnerAllServicesScreen = screen(() => import('@/features/partner/screens/PartnerAllServicesScreen'))
const NewsScreen = screen(() => import('@/features/news/screens/NewsScreen'))
const NewsDetailScreen = screen(() => import('@/features/news/screens/NewsDetailScreen'))
const BookingFlowScreen = screen(() => import('@/features/booking/screens/BookingFlowScreen'))
const OffersScreen = screen(() => import('@/features/offer/screens/OffersScreen'))
const ProfileScreen = screen(() => import('@/features/account/screens/ProfileScreen'))
const ChangePasswordScreen = screen(() => import('@/features/account/screens/ChangePasswordScreen'))
const ChangeEmailScreen = screen(() => import('@/features/account/screens/ChangeEmailScreen'))
const ChangePhoneScreen = screen(() => import('@/features/account/screens/ChangePhoneScreen'))
const AddressBookScreen = screen(() => import('@/features/account/screens/AddressBookScreen'))
const NotificationsScreen = screen(() => import('@/features/account/screens/NotificationsScreen'))
const HelpCenterScreen = screen(() => import('@/features/account/screens/HelpCenterScreen'))
const DeleteAccountScreen = screen(() => import('@/features/account/screens/DeleteAccountScreen'))
const TermsScreen = screen(() => import('@/features/account/screens/TermsScreen'))
const TermsOfUseScreen = screen(() => import('@/features/account/screens/TermsOfUseScreen'))

/** Bộ lọc mở sẵn khi vào màn đối tác theo danh mục. */
export type PartnerServicesParams = { categoryId?: string; openFilter?: boolean }

/** Bỏ tham số rỗng để URL gọn. */
const params = (p: Record<string, string | undefined>): RouteParams | undefined => {
  const out = Object.fromEntries(Object.entries(p).filter((e): e is [string, string] => !!e[1]))
  return Object.keys(out).length ? out : undefined
}

export const routes = {
  // đăng nhập: tiêu đề nằm trong nội dung màn, thanh trên chỉ có nút quay lại (không nút Home); trang tự cao đủ màn nên bỏ đệm đáy
  login: () => page('login', '', LoginScreen, () => <LoginScreen />, { ...WITH_FOOTER, right: () => <></> }),
  // tạo tài khoản: như đăng nhập (tiêu đề nằm trong nội dung màn, nút nằm cuối form dài)
  register: () => page('register', '', RegisterScreen, () => <RegisterScreen />, { ...WITH_FOOTER, right: () => <></> }),
  activateOtp: (tel: string, email?: string) =>
    page('activate-otp', '', ActivateOtpScreen, () => <ActivateOtpScreen tel={tel} email={email} />, { params: { tel }, ...WITH_FOOTER, right: () => <></> }),
  // đặt lại mật khẩu: bước 1 nhập số điện thoại, bước 2 nhập OTP (số điện thoại nằm trên URL để tải lại vẫn mở đúng màn)
  forgotPassword: () => page('forgot-password', '', ForgotPasswordScreen, () => <ForgotPasswordScreen />, { ...WITH_FOOTER, right: () => <></> }),
  resetOtp: (tel: string) => page('reset-otp', '', ResetOtpScreen, () => <ResetOtpScreen tel={tel} />, { params: { tel }, ...WITH_FOOTER, right: () => <></> }),
  // trang chủ
  // tiêu đề nằm trong nội dung màn (dưới hình minh hoạ), thanh trên chỉ có nút quay lại
  pending: () => page('pending', '', PendingScreen, () => <PendingScreen />),
  // chợ: danh sách / chi tiết (rao vặt, đồ ăn, OCOP, lưu trú, việc làm), đăng tin, đặt xe / giao hàng, cộng đồng
  marketList: (kind: string) =>
    page('market', t(`MARKET_TITLE_${kind.toUpperCase()}_M`), MarketListScreen, () => <MarketListScreen kind={kind} />, { params: { kind } }),
  foodList: (cat = '', find = false) =>
    page('food-list', t('MARKET_TITLE_FOOD_M'), FoodListScreen, () => <FoodListScreen cat={cat} find={find} />, { params: { cat } }),
  marketItem: (id: string) =>
    page('market-item', '', MarketDetailScreen, () => <MarketDetailScreen id={id} />, { params: { id }, ...WITH_FOOTER, right: () => <></> }),
  postAd: () => page('post-ad', t('MARKET_POST_AD_M'), PostAdScreen, () => <PostAdScreen />, { ...WITH_FOOTER, right: () => <></> }),
  trip: (mode: string) =>
    page('trip', t(`MARKET_TRIP_${mode.toUpperCase()}_M`), TripScreen, () => <TripScreen mode={mode} />, {
      params: { mode },
      ...WITH_FOOTER,
      right: () => <></>,
    }),
  // bảng tin cộng đồng: tự vẽ header, phủ cả thanh tab
  community: () => page('community', '', CommunityScreen, () => <CommunityScreen />, { ...WITH_FOOTER, right: () => <></> }),
  savedPosts: () => page('saved-posts', t('ACCOUNT_SAVED_POSTS_M'), SavedPostsScreen, () => <SavedPostsScreen />),
  services: () => page('services', t('SERVICES_TITLE_M'), ServicesScreen, () => <ServicesScreen />),
  // dịch vụ (SearchScreen & CategoryDetailScreen tự vẽ header căn trái)
  search: (q?: string) => page('search', '', SearchScreen, () => <SearchScreen q={q} />, { params: params({ q }), right: () => <></> }),
  categoryDetail: (id: string, title?: string) =>
    page('category', '', CategoryDetailScreen, () => <CategoryDetailScreen categoryId={id} title={title} />, {
      params: params({ id, title }),
      right: () => <></>,
    }),
  serviceDetail: (id: string) =>
    page('service', '', ServiceDetailScreen, () => <ServiceDetailScreen id={id} />, {
      params: { id },
      ...WITH_FOOTER,
      right: () => <></>,
    }),
  // đối tác
  partnerServices: (p: PartnerServicesParams = {}) =>
    page('partners', t('PARTNER_LIST_TITLE_M'), PartnerServicesScreen, () => <PartnerServicesScreen categoryId={p.categoryId} openFilter={p.openFilter} />, {
      params: params({ categoryId: p.categoryId, filter: p.openFilter ? '1' : undefined }),
    }),
  partnerDetail: (id: string) => page('partner', '', PartnerDetailScreen, () => <PartnerDetailScreen id={id} />, { params: { id } }),
  partnerAllServices: (id: string) =>
    page('partner-services', t('PARTNER_ALL_SERVICES_TITLE_M'), PartnerAllServicesScreen, () => <PartnerAllServicesScreen id={id} />, { params: { id } }),
  // tin tức
  news: (categoryId?: string) =>
    page('news', '', NewsScreen, () => <NewsScreen categoryId={categoryId} />, { params: params({ categoryId }), right: () => <></> }),
  newsDetail: (id: string) => page('news-post', t('NEWS_DETAIL_TITLE_M'), NewsDetailScreen, () => <NewsDetailScreen id={id} />, { params: { id } }),
  // đặt lịch
  booking: (serviceId?: string) =>
    page('booking', '', BookingFlowScreen, () => <BookingFlowScreen serviceId={serviceId} />, {
      params: params({ serviceId }),
      ...WITH_FOOTER,
      right: () => <></>,
    }),
  // ưu đãi
  offers: () => page('offers', t('OFFER_TITLE_M'), OffersScreen, () => <OffersScreen />),
  // tài khoản
  profile: () => page('profile', t('ACCOUNT_PROFILE_TITLE_M'), ProfileScreen, () => <ProfileScreen />, WITH_FOOTER),
  changePassword: () => page('change-password', t('ACCOUNT_CHANGE_PASSWORD_TITLE_M'), ChangePasswordScreen, () => <ChangePasswordScreen />),
  // đổi email / số điện thoại: tiêu đề nằm trong nội dung màn (căn giữa), thanh trên chỉ có nút quay lại
  changeEmail: () => page('change-email', '', ChangeEmailScreen, () => <ChangeEmailScreen />, { right: () => <></> }),
  changePhone: () => page('change-phone', '', ChangePhoneScreen, () => <ChangePhoneScreen />, { right: () => <></> }),
  addressBook: () => page('addresses', t('ACCOUNT_ADDRESS_BOOK_TITLE_M'), AddressBookScreen, () => <AddressBookScreen />, WITH_FOOTER),
  deleteAccount: () => page('delete-account', '', DeleteAccountScreen, () => <DeleteAccountScreen />, { ...WITH_FOOTER, right: () => <></> }),
  notifications: () => page('notifications', t('ACCOUNT_NOTIFICATIONS_TITLE_M'), NotificationsScreen, () => <NotificationsScreen />),
  helpCenter: () => page('help', t('ACCOUNT_HELP_CENTER_TITLE_M'), HelpCenterScreen, () => <HelpCenterScreen />),
  terms: () => page('terms', t('ACCOUNT_TERMS_TITLE_M'), TermsScreen, () => <TermsScreen />),
  termsOfUse: () => page('terms-of-use', t('ACCOUNT_TERMS_OF_USE_M'), TermsOfUseScreen, () => <TermsOfUseScreen />),
}

/** key trên URL → route. Thiếu tham số bắt buộc thì trả undefined (NavStack bỏ qua màn đó). */
const RESOLVERS: Record<string, (p: RouteParams) => Route | undefined> = {
  login: () => routes.login(),
  register: () => routes.register(),
  'activate-otp': (p) => (p.tel ? routes.activateOtp(p.tel) : undefined),
  'forgot-password': () => routes.forgotPassword(),
  'reset-otp': (p) => (p.tel ? routes.resetOtp(p.tel) : undefined),
  pending: () => routes.pending(),
  search: (p) => routes.search(p.q),
  category: (p) => (p.id ? routes.categoryDetail(p.id, p.title) : undefined),
  service: (p) => (p.id ? routes.serviceDetail(p.id) : undefined),
  partners: (p) => routes.partnerServices({ categoryId: p.categoryId, openFilter: p.filter === '1' }),
  partner: (p) => (p.id ? routes.partnerDetail(p.id) : undefined),
  'partner-services': (p) => (p.id ? routes.partnerAllServices(p.id) : undefined),
  market: (p) => (p.kind ? routes.marketList(p.kind) : undefined),
  'food-list': (p) => routes.foodList(p.cat ?? ''),
  'market-item': (p) => (p.id ? routes.marketItem(p.id) : undefined),
  'post-ad': () => routes.postAd(),
  trip: (p) => (p.mode ? routes.trip(p.mode) : undefined),
  community: () => routes.community(),
  'saved-posts': () => routes.savedPosts(),
  services: () => routes.services(),
  news: (p) => routes.news(p.categoryId),
  'news-post': (p) => (p.id ? routes.newsDetail(p.id) : undefined),
  booking: (p) => routes.booking(p.serviceId),
  offers: () => routes.offers(),
  profile: () => routes.profile(),
  'change-password': () => routes.changePassword(),
  'change-email': () => routes.changeEmail(),
  'change-phone': () => routes.changePhone(),
  addresses: () => routes.addressBook(),
  'delete-account': () => routes.deleteAccount(),
  notifications: () => routes.notifications(),
  help: () => routes.helpCenter(),
  terms: () => routes.terms(),
  'terms-of-use': () => routes.termsOfUse(),
}

export const resolveRoute = (key: string, params: RouteParams): Route | undefined => RESOLVERS[key]?.(params)
