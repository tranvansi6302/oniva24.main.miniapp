# hb.main (mini app chính)

> Hiện chỉ có 2 tab (Trang chủ, Cài đặt); bản dịch và icon dùng API giả (`src/core/http/fake-config-api.ts`). Chưa mang qua: đăng nhập / SSO, màn khoá, tin tức, lịch công tác, thông báo, PDF. Các đoạn bên dưới nói về những phần đó là tài liệu gốc, chỉ để tham khảo. `homebooking-design`, `homebooking-kit` link thẳng `../hb.core`, không qua npm và không có bản vá.

Mini app chính của HomeBooking, chạy trong WebView của SuperApp. Đây là cửa vào của cả hệ thống: trang chủ công khai (tin tức, lịch công tác), **đăng nhập theo vai trò** (Sinh viên / Giảng viên) và **màn khoá app**. Đăng nhập xong, app này mở mini app của vai trò (`homebooking.customer` hoặc `homebooking.partner`) qua bridge của SuperApp.

| | |
| --- | --- |
| Tên package | `hb.main` |
| AppId (SuperApp) | `homebooking.main` (`ejsc.appId` trong `package.json`) |
| Công nghệ | SolidJS + TypeScript + Vite, giao diện `homebooking-design`, phần nền `homebooking-kit`, dữ liệu qua REST API |
| Cổng dev | `6302` |
| Repo | `hb.main.miniapp`, nhánh chính `main` |

Tài liệu liên quan: [AGENTS.md](AGENTS.md) (quy tắc đầy đủ), `../ARCHITECTURE.md` (toàn hệ thống), `../doc-sp/README.md` (bridge `window.ejsc`), `../doc-sp/MINI_APP_NAVIGATION.md` (mở mini app, điều hướng), `../doc-sp/AUTH_LOCK_FLOW.md` (khoá app). README của hai app vai trò: `../hb.partner.miniapp/README.md`, `../hb.partner.miniapp/README.md`.

## Mục lục

1. [Vị trí trong hệ thống](#1-vị-trí-trong-hệ-thống)
2. [Bắt đầu nhanh](#2-bắt-đầu-nhanh)
3. [Cấu hình môi trường](#3-cấu-hình-môi-trường)
4. [Lệnh](#4-lệnh)
5. [Cấu trúc thư mục](#5-cấu-trúc-thư-mục)
6. [Khởi động app](#6-khởi-động-app)
7. [Điều hướng: tab, màn push, URL](#7-điều-hướng-tab-màn-push-url)
8. [Đăng nhập](#8-đăng-nhập)
9. [Phiên đăng nhập và bridge SuperApp](#9-phiên-đăng-nhập-và-bridge-superapp)
10. [Mở mini app vai trò](#10-mở-mini-app-vai-trò)
11. [Gọi API và xử lý lỗi](#11-gọi-api-và-xử-lý-lỗi)
12. [Màn khoá app (#/relock)](#12-màn-khoá-app-relock)
13. [Quy tắc code](#quy-tắc-code-bắt-buộc)
14. [Phát hành](#phát-hành)
15. [Thư viện homebooking-design / homebooking-kit](#thư-viện-homebooking-design--homebooking-kit)

## 1. Vị trí trong hệ thống

```mermaid
flowchart TB
  SA["SuperApp (native, bridge window.ejsc)"]
  subgraph MAIN["homebooking.main (repo này)"]
    H["Trang chủ công khai<br/>Tin tức · Lịch công tác · Cài đặt"]
    L["Đăng nhập<br/>SV: mã SV + mật khẩu<br/>GV: Google SSO"]
    R["Màn khoá #/relock"]
  end
  ST["homebooking.customer<br/>(mini app Sinh viên)"]
  LE["homebooking.partner<br/>(mini app Giảng viên)"]
  API[("Backend REST /v1")]

  SA -- "mở app" --> MAIN
  H -- "chọn vai trò" --> L
  L -- "saveAuth (lưu phiên lên host)" --> SA
  L -- "openDeeplink homebooking://mini-app/open?id=…&replace=true" --> ST
  L -- "openDeeplink" --> LE
  ST -- "getUserInfo (đọc phiên)" --> SA
  LE -- "getUserInfo" --> SA
  ST -- "Về trang chủ / đăng xuất: homebooking://mini-app/homebooking.main" --> MAIN
  LE -- "đăng xuất" --> MAIN
  MAIN & ST & LE -- REST --> API
```

Mỗi mini app có source, repo, AppId và gói zip riêng. Chúng không import nhau; thứ dùng chung lúc chạy chỉ là **phiên đăng nhập lưu trên SuperApp**. Thứ dùng chung lúc build là hai thư viện `homebooking-design` và `homebooking-kit` (đóng gói thẳng vào bundle của từng app).

## 2. Bắt đầu nhanh

Cần Node ≥ 20.19 và pnpm.

```bash
pnpm install
pnpm dev:mock     # dữ liệu giả, chưa cần backend (đăng nhập: tên bất kỳ, mật khẩu 123456)
pnpm dev          # API thật theo .env.development (đi qua proxy /v1 của Vite tới server test)
```

Mở http://localhost:6302, hoặc quét QR in trong terminal để mở trên điện thoại cùng Wi-Fi. Trên trình duyệt không có SuperApp: phiên lưu ở `sessionStorage`, và sau khi đăng nhập app mở trang tài khoản (`routes.profile`) thay cho mini app vai trò.

## 3. Cấu hình môi trường

Các file: `.env` (mặc định) → `.env.development` (`pnpm dev`) / `.env.production` (`pnpm build`, `pnpm zip`) / `.env.mock` (`pnpm dev:mock`) → `.env.local` (máy mình, không commit; chép từ `.env.example`). Code chỉ đọc qua `env` trong `src/core/config/env.ts`.

| Biến | Ý nghĩa |
| --- | --- |
| `VITE_APP_NAME` | Tên hiển thị, mặc định `HomeBooking` |
| `VITE_API_BASE_URL` | Gốc REST API, không có `/` cuối. Dev: `/v1` (đi qua proxy); production: URL tuyệt đối kết thúc bằng `/v1` |
| `VITE_DEV_PROXY_TARGET` | Server thật phía sau proxy `/v1` lúc dev (chỉ dùng trong `vite.config.ts`) |
| `VITE_API_TIMEOUT` | Thời gian chờ mỗi request (ms), mặc định 15000 |
| `VITE_API_MOCK` | `true`: dùng `features/*/mock.ts` (chỉ có tác dụng khi chạy dev) |
| `VITE_AUTH_REFRESH_PATH` | Đường dẫn làm mới token khi 401, đang là `/auth/refresh` |
| `VITE_SSO_API_BASE_URL` | Gốc backend tuyệt đối để mở trang Google (không qua proxy, vì cookie correlation phải thuộc domain backend) |
| `VITE_SSO_CALLBACK_URL` | Trang nhận kết quả Google trên trình duyệt. **Phải khớp nguyên văn allow-list của backend** (cả `/` cuối) |
| `VITE_SSO_APP_CALLBACK_URL` | Callback khi chạy trong SuperApp, mặc định `homebooking://oauth/callback` |
| `VITE_NEWS_API_BASE_URL`, `VITE_NEWS_PROXY_TARGET` | API tin tức website trường (tin tuyển sinh) |
| `VITE_FILE_PROXY_TARGET` | Lúc dev đọc file (PDF) của website trường qua proxy `/file-proxy` |
| `VITE_GESTURE_DEBUG` | `1`: bật khung ghi sự kiện chạm để debug cử chỉ |

**Giá trị đang đặt theo môi trường** (`.env.local` và biến môi trường lúc chạy lệnh luôn thắng):

| Lệnh | File đọc | Giá trị chính |
| --- | --- | --- |
| `pnpm dev` | `.env` + `.env.development` | API `/v1` → proxy tới `https://api.example.invalid`; SSO mở thẳng `https://api.example.invalid/v1`, callback `http://localhost:6302`; tin tức qua `/news-api`, file qua `/file-proxy` |
| `pnpm dev:mock` | `.env` + `.env.mock` | `VITE_API_MOCK=true`, không gọi server |
| `pnpm build`, `pnpm zip` (bản dev) | `.env` + `.env.production` (+ đè bản `dev` trong `scripts/zip-env.js`) | API server test `https://api.example.invalid/v1`, SSO `https://api.example.invalid/v1`, SSO callback `https://api.example.invalid/` |
| `pnpm zip` (bản prod) | `.env` + `.env.production` + đè bản `prod` trong `scripts/zip-env.js` | API `https://api.example.invalid/v1`, SSO `https://api.example.invalid/v1`, SSO callback `https://api.example.invalid/` |

Biến dùng chung cho mọi môi trường nằm trong `.env`: `VITE_APP_NAME=HomeBooking`, `VITE_API_TIMEOUT=15000`, `VITE_AUTH_REFRESH_PATH=/auth/refresh`, `VITE_NEWS_API_BASE_URL=https://api.example.invalid/api`.

## 4. Lệnh

| Lệnh | Việc |
| --- | --- |
| `pnpm dev` / `pnpm dev:mock` | Chạy dev (API thật / dữ liệu giả) |
| `pnpm verify` | typecheck + lint + `check:structure` + test. **Chạy trước khi commit** |
| `pnpm build` | Build vào `dist/` |
| `pnpm zip` | Build và đóng gói cả hai bản: dev (máy chủ test) và prod (máy chủ chính thức) vào `../build-miniapps/<main\|student\|lecture>/<appId>.dev-<ddMMyyyyHHmmss>.zip` và `<appId>.prod-<ddMMyyyyHHmmss>.zip`, xoá ZIP cũ trước khi build; địa chỉ máy chủ của từng bản ở `scripts/zip-env.js` |
| `pnpm deploy:miniapp` | Nhập version, changelog, token; build zip và upload lên API (xem [Phát hành](#phát-hành)) |
| `pnpm gen feature <tên>` | Sinh khung feature (api, types, mock, manifest, màn danh sách) |
| `pnpm gen screen <feature> <TênScreen>` | Sinh màn mới, in sẵn đoạn khai báo route |
| `pnpm gen component <feature\|ui> <Tên>` | Sinh component nghiệp vụ hoặc `shared/ui` |
| `pnpm lint:fix` / `pnpm format` | Sửa lint / format |

## 5. Cấu trúc thư mục

```text
src/
├── main.tsx                 khởi động: CSS, bắt kết quả Google, đọc phiên, chọn App hoặc RelockApp
├── app/
│   ├── App.tsx              NavStack + overlay (LoadingOverlay, Toaster) + SessionWatcher + AppShell
│   ├── RelockApp.tsx        gốc của màn khoá (không NavStack, không tab)
│   ├── routes.tsx           mọi màn push (lazy) + RESOLVERS (mở thẳng qua URL)
│   ├── shell/               AppShell (tab bar nổi), menu.ts (gom manifest), SessionWatcher (popup hết phiên)
│   └── styles/              tokens.css (mọi màu, chữ, khoảng cách), global, app, popup
├── core/                    phần riêng của app, không render giao diện
│   ├── config/env.ts        đọc .env (chỉ đọc env ở đây)
│   ├── http/api.ts          client REST: token, Accept-Language, làm mới token khi 401
│   ├── http/public-api.ts   client API công khai (dùng được trong Web Worker)
│   ├── auth/session.ts      MỘT phiên đăng nhập (student hoặc lecturer), lưu ở host / sessionStorage
│   ├── native/mini-app.ts   mở mini app khác qua openDeeplink
│   ├── native/foreground.ts đợi WebView hiện lại (sau trang Google) rồi mới mở mini app
│   ├── i18n/                t('key'), locales/vi.json + en.json, chữ server DEMO_* từ GET /common/Lang
│   ├── loading/             withOverlayLoading: điều phối lớp phủ chờ
│   └── cache/               bản dịch, dữ liệu tải một lần; đồng bộ nền bằng Web Worker
├── shared/
│   ├── ui/                  bộ component của app (bọc homebooking-design)
│   ├── auth/                vai trò đăng nhập gần nhất (last-role.ts)
│   ├── notices/, posts/     nghiệp vụ dùng chung
│   └── styles/screen.css    bố cục màn
└── features/
    ├── home/                tab Trang chủ: thẻ vai trò, tin tuyển sinh, xem PDF
    ├── office-calendar/     tab Lịch công tác
    ├── news/                tab Tin tức
    ├── account/             tab Cài đặt (ngôn ngữ), màn Thông tin tài khoản
    ├── auth/                đăng nhập SV / GV, Google SSO, màn khoá
    └── notices/             chi tiết thông báo (không phải tab)
```

Mỗi feature theo cùng khuôn: `manifest.ts` (khai báo menu), `screens/`, `components/`, `api.ts`, `types.ts`, `mock.ts`, `api.test.ts`, `<tên>.css`.

## 6. Khởi động app

```mermaid
sequenceDiagram
  participant M as main.tsx
  participant SSO as features/auth/sso
  participant S as core/auth/session
  participant H as SuperApp (ejsc)
  participant U as Giao diện
  M->>SSO: captureSsoCallback() — URL có #loginResult=… thì lấy mã, trả lại hash cũ
  M->>M: ejsc_path=/relock hoặc /login~role=… → đổi sang hash
  M->>M: disablePageZoom(), (dev mock) loadMocks()
  par không chặn
    M->>M: initLocale() (getAppLanguage → localStorage → vi)
    M->>M: initLangs() (bản dịch lưu IndexedDB + worker tải mới)
  end
  M->>S: watchHostSession() — nghe ejsc:native-event
  M->>S: await initSession()
  S->>H: getUserInfo({ sessionRole }) (trình duyệt: sessionStorage)
  H-->>S: phiên hoặc rỗng
  M->>M: checkCacheVersion()
  alt hash là #/relock
    M->>U: render(RelockApp)
  else
    M->>U: render(App) → NavStack → AppShell → tab Trang chủ
    M->>M: tải sẵn mã các tab, màn push lúc rảnh (preloadScreens)
  end
```

Khác với hai app vai trò, Main **đợi đọc xong phiên** trước khi vẽ, vì thẻ vai trò ở trang chủ cần biết đã đăng nhập vai trò nào.

## 7. Điều hướng: tab, màn push, URL

**Tab** dựng tự động từ `features/*/manifest.ts` (`app/shell/menu.ts` gom bằng `import.meta.glob`, xếp theo `order`, lọc theo `permission`). Thêm / bớt / đổi thứ tự tab: sửa manifest, không sửa `AppShell`.

| order | id | Tab | Màn |
| --- | --- | --- | --- |
| 10 | `home` | Trang chủ | `HomeScreen` (import thẳng, có trong bundle đầu) |
| 20 | `office-calendar` | Lịch công tác | `OfficeCalendarScreen` (lazy) |
| 30 | `news` | Tin tức | `NewsScreen` (lazy, dựng sẵn `eager`, có skeleton) |
| 90 | `account` | Cài đặt | `AccountScreen` (lazy) |

**Màn push** khai báo trong `src/app/routes.tsx`. NavStack ghi stack lên hash URL (vd. `#/notice~id=5`), tải lại trang thì `resolveRoute` dựng lại đúng màn.

| Route key | Hàm | Màn |
| --- | --- | --- |
| `login` | `routes.login(role)` | Đăng nhập theo vai trò |
| `profile` | `routes.profile(role)` | Thông tin tài khoản (dùng khi không mở được mini app vai trò) |
| `admission-news` | `routes.admissionNews()` | Tất cả tin tuyển sinh |
| `admission-news-detail` | `routes.admissionNewsDetail(id)` | Chi tiết tin tuyển sinh |
| `news-detail` | `routes.newsDetail(id)` | Chi tiết tin ở tab Tin tức |
| `pdf` | `routes.pdfViewer(url)` | Xem PDF (pdf.js tải từ CDN, khoá phiên bản trong `features/home/pdf-library.ts`) |
| `notice` | `routes.noticeDetail(id)` | Chi tiết thông báo |

```mermaid
flowchart TD
  Root["NavStack root = AppShell (TabBarView)"]
  Root --> T1["Trang chủ"] & T2["Lịch công tác"] & T3["Tin tức"] & T4["Cài đặt"]
  T1 -- "thẻ Sinh viên / Giảng viên (chưa đăng nhập)" --> LG["login~role=…"]
  T1 -- "Xem tất cả" --> AN["admission-news"] --> AND["admission-news-detail"] --> PDF["pdf"]
  T3 --> ND["news-detail"] --> PDF
  LG -- "không có SuperApp" --> PF["profile"]
```

Thêm màn mới: `pnpm gen screen <feature> <TênScreen>`, rồi làm 3 bước trong `routes.tsx` (khai báo bằng `screen(() => import(...))`, thêm hàm trong `routes`, thêm dòng `RESOLVERS`). Nút Home ở thanh trên chỉ hiện từ màn cấp 2.

## 8. Đăng nhập

Màn `features/auth/screens/LoginScreen.tsx`, mở từ thẻ vai trò ở trang chủ (`features/home/components/RoleCards.tsx`).

```mermaid
flowchart TD
  A["Bấm thẻ vai trò ở Trang chủ"] --> B{"Đã có phiên đúng vai trò?<br/>sessionFor(role)"}
  B -- "có" --> O["openRoleApp(role)"]
  B -- "chưa" --> C["stack.push(routes.login(role))"]
  C --> D{"role"}
  D -- "student" --> S1["Form mã SV + mật khẩu<br/>POST /student/Student/login"]
  D -- "lecturer" --> G1["Nút Sign in with Google<br/>(xem sơ đồ Google)"]
  S1 --> SV["saveSession(payload, 'student')<br/>loginId = mã SV"]
  G1 --> SG["POST /auth/login/result<br/>saveSession(payload, 'lecturer')<br/>loginId = email"]
  SV & SG --> T["toast success · saveLastLoginRole · stack.reset([])"]
  T --> W["waitForForeground()"]
  W --> O
  O --> R{"Kết quả"}
  R -- "opened" --> X["SuperApp thay Main bằng mini app vai trò"]
  R -- "unavailable (trình duyệt)" --> P["stack.push(routes.profile(role))"]
  R -- "failed" --> E["toast error + lý do"]
  S1 -. "lỗi" .-> ERR["ErrorAlert: loginErrorMessage(e, kind)"]
  SG -. "lỗi" .-> ERR
```

### Sinh viên: mã SV + mật khẩu

`loginStudent(studentCode, password)` trong `features/auth/api.ts`: gửi `{ maSv, password }` tới `POST /student/Student/login` (`auth: false`, `retry: 0`), mật khẩu gửi nguyên (không tự MD5). Kết quả cùng dạng với `login/result` (cặp token, hạn token theo giây Unix, `account`). Mã SV được lưu làm `loginId` để màn khoá chỉ cần hỏi mật khẩu.

### Giảng viên: Google SSO

Google chặn đăng nhập trong WebView nhúng, nên có hai đường (`features/auth/sso.ts`):

```mermaid
sequenceDiagram
  participant U as Người dùng
  participant G as GoogleLoginAction
  participant SSO as sso.ts
  participant H as SuperApp
  participant B as Backend
  participant GG as Google
  U->>G: bấm "Sign in with Google"
  G->>G: withOverlayLoading(…, DEMO_AUTH_LOGIN_LOADING)
  G->>SSO: startSsoLogin('Google')
  alt Trong SuperApp (có bridge openAuthSession)
    SSO->>H: ejsc.openAuthSession({ url, callbackUrl: homebooking://oauth/callback })
    H->>B: mở Custom Tab / ASWebAuthenticationSession: GET /auth/Google/login?callbackUrl=…
    B->>GG: chuyển sang Google
    GG-->>B: đăng nhập xong
    B-->>H: chuyển về homebooking://oauth/callback#loginResult=…
    H-->>SSO: { url, loginResult }
    SSO-->>G: { kind: 'result', resultId }
    G->>B: POST /auth/login/result { resultId }
  else Trên trình duyệt
    SSO->>SSO: nhớ hash hiện tại (sessionStorage homebooking_sso_return)
    SSO->>B: location.assign(GET /auth/Google/login?callbackUrl=VITE_SSO_CALLBACK_URL)
    B-->>U: trang quay về <callback>#loginResult=…
    Note over SSO: main.tsx: captureSsoCallback() lấy mã, trả lại hash cũ TRƯỚC khi NavStack đọc hash
    G->>SSO: onMount: takeSsoResult()
    G->>B: POST /auth/login/result { resultId }
  end
  B-->>G: { accessToken, refreshToken, account, … }
  G->>G: saveSession(…, 'lecturer') → onSuccess()
```

Mã `loginResult` chỉ sống 2 phút. Với `pnpm dev:mock`, `startSsoLogin` trả ngay mã giả. `callbackUrl` phải khớp nguyên văn allow-list backend, sai một ký tự là backend từ chối.

### Câu báo lỗi đăng nhập

`features/auth/login-error.ts` đổi `messageCode` của backend sang key i18n. Cùng mã nhưng câu khác nhau theo cách đăng nhập:

| messageCode | Sinh viên | Google SSO |
| --- | --- | --- |
| `ERR_LOGIN_REQUEST_INVALID` | `DEMO_AUTH_ERR_LOGIN_REQUEST_INVALID` | `DEMO_AUTH_ERR_LOGIN_REQUEST_INVALID` |
| `ERR_USER_LOGIN_FAIL` | `DEMO_AUTH_LOGIN_INVALID_CREDENTIALS` | `DEMO_AUTH_ERR_USER_LOGIN_FAIL` |
| `ERR_SSO_LOGIN_RESULT_INVALID` | | `DEMO_AUTH_ERR_SSO_LOGIN_RESULT_INVALID` |
| `ERR_SSO_ACCOUNT_NOT_FOUND` | | `DEMO_AUTH_ERR_SSO_ACCOUNT_NOT_FOUND` |
| `ERR_UNAUTHORIZED` | | `DEMO_AUTH_ERR_UNAUTHORIZED` |
| `ERR_SSO_PROVIDER_NOT_CONFIGURED` | | `DEMO_AUTH_LOGIN_GOOGLE_NOT_READY_ERROR` |
| mã khác | `errorMessage(e)` | `errorMessage(e)` |

## 9. Phiên đăng nhập và bridge SuperApp

`src/core/auth/session.ts`. Nguyên tắc: **một máy chỉ giữ MỘT phiên** (sinh viên HOẶC giảng viên), dùng chung cho Main và mini app vai trò. Đăng nhập vai trò khác thì phiên cũ bị thay.

| Môi trường | Nơi lưu | Ghi chú |
| --- | --- | --- |
| SuperApp | Host: `ejsc.saveAuth` / `getUserInfo` / `logout` | Payload kèm `sessionRole`, `loginId`; mini app vai trò đọc lại bằng `getUserInfo` |
| Ejsc Dev (host thử nghiệm Flutter) | Host tách kho theo `sessionRole` | Lưu vai trò mới thì xoá kho vai trò còn lại |
| Trình duyệt | `sessionStorage` key `homebooking_session` | Đóng tab là mất phiên |

Bridge được gọi qua `callHostFn(names, args, timeout)` của `homebooking-kit/native/host` (thử lần lượt các tên hàm, quá hạn coi như thất bại). Ngoài SuperApp mọi hàm trả "không có host".

Native báo phiên đổi qua sự kiện `ejsc:native-event`, `watchHostSession()` nghe:

| eventName | App làm gì |
| --- | --- |
| `user_login` | WebView khác vừa đăng nhập / làm mới token → `initSession()` đọc lại |
| `app_unlocked` | Vừa mở khoá → đọc lại phiên |
| `user_logout` | Đăng xuất hẳn → xoá phiên trong bộ nhớ, `SessionWatcher` đưa về màn gốc |

## 10. Mở mini app vai trò

`src/core/native/mini-app.ts`:

```ts
MAIN_APP_ID = 'homebooking.main'
ROLE_APP_ID = { student: 'homebooking.customer', lecturer: 'homebooking.partner' }
openRoleApp(role) // → ejsc.openDeeplink({ url: 'homebooking://mini-app/open?id=<appId>&replace=true' })
```

- `replace=true`: mini app vai trò **thay** Main, không mở chồng. Trước khi mở, `LoginScreen` gọi `stack.reset([])` để khi Back từ app vai trò về Main thì thấy trang chủ, không thấy lại form đăng nhập.
- `waitForForeground()` đợi WebView thật sự hiện lại (sau Custom Tab của Google) rồi mới mở, tránh WebView mới đứng trắng.
- Kết quả: `opened`, `unavailable` (trình duyệt, không có bridge → mở trang `profile`), `failed` (host báo lỗi → `toast('error', …)` kèm lý do, đã ẩn token / password trong lý do).
- Hai app vai trò mở ngược lại Main bằng `homebooking://mini-app/homebooking.main` (không `replace`).

## 11. Gọi API và xử lý lỗi

`src/core/http/api.ts` dựng từ `createHttpClient` của `homebooking-kit`.

```mermaid
sequenceDiagram
  participant S as Màn hình
  participant F as features/x/api.ts
  participant A as api (core/http/api)
  participant B as Backend
  S->>F: listXxx()
  F->>A: api.get('/xxx', { query })
  A->>A: gắn Authorization: <token thô>, Accept-Language
  A->>B: GET /v1/xxx
  B-->>A: { success, data, message, messageCode }
  A->>A: unwrapEnvelope → data hoặc HttpError
  A-->>F: data
  F-->>S: toXxx(dto) → model
```

Request lỗi mạng / 5xx với GET được thử lại tự động. Khi gặp **HTTP 401** (request có `auth` và chưa gọi lại lần nào):

```mermaid
flowchart TD
  E["Request trả 401"] --> C1{"Token đã gửi còn trùng token hiện tại?"}
  C1 -- "khác (request khác đã đổi token)" --> RP["Gọi lại với token mới"]
  C1 -- "trùng" --> RH["initSession(): đọc lại phiên từ host<br/>(mini app khác có thể vừa làm mới token)"]
  RH --> C2{"Token đổi?"}
  C2 -- "có" --> RP
  C2 -- "không" --> RF["POST /auth/refresh { accessToken, refreshToken }<br/>(nhiều request 401 dùng chung một lần)"]
  RF -- "OK: saveSession cặp mới" --> RP
  RF -- "bị từ chối" --> RH2["initSession() lần nữa"]
  RH2 --> C3{"Có phiên mới hơn?"}
  C3 -- "có" --> RP
  C3 -- "không" --> CL["clearSession() + sessionExpired()"]
  CL --> AL["SessionWatcher: popup 'Phiên đăng nhập đã kết thúc'<br/>nút Đóng / Đăng nhập lại → routes.login(lastLoginRole)"]
```

Ghi chú:

- Backend chỉ giữ **một phiên** mỗi tài khoản. Đăng nhập ở máy khác thì phiên cũ bị đóng và backend trả cùng mã `ERR_UNAUTHORIZED` như khi hết hạn, nên câu báo nói chung cả hai trường hợp (`auth.sessionEndedMessage`).
- Phải đọc lại phiên từ host trước khi làm mới: refresh token bị xoay sau mỗi lần làm mới, mini app khác có thể đã làm mới lúc Main nằm nền. Làm mới bằng cặp cũ sẽ bị từ chối và xoá phiên chung của cả SuperApp.
- Interceptor của Main chỉ bắt **HTTP 401**. Hai app vai trò bắt thêm envelope `ERR_UNAUTHORIZED` trả kèm HTTP 200 (xem README của chúng). Trong luồng đăng nhập Google, `ERR_UNAUTHORIZED` được đổi thành câu báo `DEMO_AUTH_ERR_UNAUTHORIZED`.
- HTTP không tự bật loading. Thao tác cần chặn toàn màn thì handler bọc `withOverlayLoading(() => work(), label?)` (`core/loading/overlay-loading.ts`); việc nhiều bước (API rồi lưu phiên lên host) bọc một lần quanh toàn bộ.
- `api` option hay dùng: `auth: false`, `retry: 0`, `raw: true`, `signal`, `responseType: 'blob'`; upload truyền `FormData`.

## 12. Màn khoá app (#/relock)

SuperApp bản có khoá (nhận biết bằng bridge `reportUnlockFailed`, hàm `hostManagesSession()`) mở một WebView `homebooking.main` **mới** tại `#/relock` làm lớp phủ trên cùng khi app ở nền quá lâu. `main.tsx` thấy hash này thì vẽ `RelockApp` (không NavStack, không tab, không nút quay lại).

```mermaid
flowchart TD
  A["App ở nền quá lâu"] --> B["Native mở homebooking.main tại #/relock"]
  B --> C["RelockScreen: getUserInfo → vai trò, loginId, tên"]
  C --> D{"Vai trò"}
  D -- "student" --> E["Hiện mã SV cố định, chỉ nhập mật khẩu<br/>loginStudent()"]
  D -- "lecturer" --> F["Google SSO kèm loginHint = email"]
  E -- "sai mật khẩu" --> G["reportUnlockFailed → hiện số lần còn lại"]
  E -- "đúng" --> H["saveAuth → native so đúng người rồi tự gỡ màn khoá<br/>người dùng ở nguyên trang đang xem"]
  F --> H
  H --> I["Các WebView khác nghe app_unlocked → đọc lại phiên"]
  C --> K["Nút Đăng nhập tài khoản khác"]
  K --> L["POST /auth/logout (best-effort) + clearSession<br/>native đăng xuất hẳn, đóng mọi mini app về trang chủ"]
```

Chi tiết máy trạng thái và hợp đồng bridge: `../doc-sp/AUTH_LOCK_FLOW.md`.

## Quy tắc code (bắt buộc)

Bản đầy đủ nằm trong [AGENTS.md](AGENTS.md) và skill `homebooking-standards` (`.cursor/skills/`, `.claude/skills/`, `.agents/skills/`). Dưới đây là phần người mới cần nhớ trước khi viết dòng đầu tiên. `pnpm verify` (lint + `check:structure`) chặn phần lớn các lỗi này.

### Kiến trúc và import

```mermaid
flowchart LR
  app["app/"] --> features["features/"]
  app --> shared["shared/"]
  features --> shared
  features -. "chỉ @/app/routes, @/app/shell/*" .-> app
  features --> core["core/"]
  shared --> core
  core --> kit["homebooking-kit"]
  shared --> design["homebooking-design"]
  features -. "CẤM" .-x other["feature khác"]
```

- Chiều phụ thuộc: `app → features → shared → core → homebooking-kit / homebooking-design`. `core/` không biết gì về `shared/`, `features/`, `app/`.
- Feature không import feature khác. Cần dùng chung thì đưa lên `shared/<nhóm>/`.
- Cùng thư mục dùng `./Xxx`, còn lại luôn `@/…`. Không dùng `../`. Không tạo `index.ts` gom export. Kiểu dùng `import type`.

### Đặt tên

| Loại | Quy tắc | Ví dụ |
| --- | --- | --- |
| Thư mục | `kebab-case` | `leave-request/` |
| File component | `PascalCase`, trùng tên component, `export default` | `NoticeItem.tsx` |
| Màn hình / sheet / hộp thoại | Bắt buộc hậu tố | `XxxScreen`, `XxxSheet`, `XxxDialog` |
| File logic | `kebab-case` | `http-client.ts` |
| Hằng số | `UPPER_SNAKE` | `NOTICE_PAGE_SIZE` |
| Kiểu | `PascalCase`, DTO hậu tố `Dto` | `Notice`, `NoticeDto` |
| Class CSS | `<feature>-<khối>-<phần>`, trạng thái `is-*` | `.notices-item-title` |
| Key i18n của app | `<feature>.<tên>` camelCase | `notices.empty` |
| Route key (URL) | `kebab-case` | `leave-request-detail` |

Tên biến, hàm, file bằng tiếng Anh; comment và chữ giao diện bằng tiếng Việt. Không đặt tên chung chung (`helpers`, `utils`, `common`, `misc`, `index`…).

### Gọi API

- Chỉ gọi mạng qua `api` (`@/core/http/api`). **Không gọi `fetch` trực tiếp** (lint và `check:structure` chặn).
- Mỗi endpoint một hàm trong `features/<tên>/api.ts` (hoặc `shared/<nhóm>/api.ts`), tên động từ + danh từ (`listNotices`, `getNotice`, `createLeaveRequest`), kèm comment một dòng `/** GET /notices/:id */`.
- Hàm api nhận DTO và **trả model** qua `toXxx(dto)`. Màn hình không thấy DTO. Danh sách phân trang trả `Paged<T>` qua `toPaged`.
- Lỗi luôn là `HttpError` (`kind`: network, timeout, aborted, http, business, parse). Câu báo người dùng: `errorMessage(e)` (`homebooking-kit/http/http-error`).
- Envelope backend (`{ success, data, message, messageCode }`) được bóc ở một chỗ: `homebooking-kit/http/envelope`.
- Token gửi **thô** trong `Authorization` (không có `Bearer `; có `Bearer` thì backend trả 500 "JWT is not well formed").
- Có endpoint mới: thêm mock vào `mock.ts` và test hàm map trong `api.test.ts`.
- Cấu hình chỉ đọc qua `env` (`@/core/config/env`), không đọc `import.meta.env.VITE_*` ở chỗ khác.

### Màn hình và component

- Màn push khai báo trong `src/app/routes.tsx` (3 bước: `screen(() => import(...))`, hàm trong `routes`, dòng trong `RESOLVERS`). Màn tab khai báo bằng `tab` trong `features/<tên>/manifest.ts`.
- Mở màn: `stack.push(routes.xxx(id))`, hoặc `{...stack.link(() => routes.xxx(id))}` để dựng sẵn lúc chạm.
- Mỗi màn có đủ **3 trạng thái**: đang tải (Skeleton), lỗi (EmptyState + nút Thử lại), trống (EmptyState).
- Màn và component nghiệp vụ chỉ dùng `@/shared/ui/*`, **không import component giao diện thẳng từ `homebooking-design`**. Thiếu thì thêm vào `shared/ui` (bọc homebooking-design, giữ nguyên prop), khác kiểu thì thêm `kind`/prop, không viết CSS đè ở feature.
- Ngoại lệ import thẳng từ `homebooking-design`: `NavStack`, `TabBarView`, `Toaster`, `Page` (chỉ trong `app/`) và hàm không giao diện (`useStack`, `toast`, `haptic`, `afterTransition`, `useScreenActive`…).
- Không viết tay `<input>`, `<textarea>`, `<select>` trong màn; dùng `TextField`, `Select`, `DateField`.
- Không destructure props (`p.title`, không `{ title }`), sẽ mất reactivity.
- File `Screen` chỉ ghép bố cục; quá khoảng 250 dòng thì tách ra `components/`.

### Toast, popup, loading

| Tình huống | Dùng |
| --- | --- |
| Thao tác thành công | `toast('success', t('…'))` (từ `homebooking-design`) |
| Lỗi thao tác ngắn (không mở được mini app…) | `toast('error', t('common.error'), lyDo)` |
| Lỗi API trong form | `ErrorAlert` (`@/shared/ui/ErrorAlert`); lỗi nhập hiện dưới ô qua prop `error` |
| Hỏi lại trước khi gửi / xoá / đăng xuất | `Alert` (`@/shared/ui/Alert`), nút chính ghi `t('common.confirm')` ("Xác nhận"), việc cụ thể nằm ở tiêu đề |
| Chặn toàn màn khi chờ | Lớp phủ chung `shared/ui/LoadingOverlay` (đã gắn sẵn trong `App.tsx`), không tự dựng lớp phủ thứ hai |
| Tải dữ liệu, kéo làm mới, tải trước | Skeleton / loading cục bộ, không phủ toàn màn |

Nút gửi `disabled` khi đang gửi để chặn bấm lặp.

### i18n

- Mọi chữ trên giao diện qua `t('key')` (`@/core/i18n/i18n`). Không viết chữ cứng trong JSX.
- Hai nguồn chữ: key của app dạng `<feature>.<tên>` trong `src/core/i18n/locales/vi.json` **và** `en.json` (thêm vào cả hai); key của server dạng `DEMO_…` tải từ `GET /common/Lang`.
- Thứ tự tra: server theo ngôn ngữ đang chọn → JSON theo ngôn ngữ → server ngôn ngữ còn lại → JSON tiếng Việt → trả nguyên key. Lúc dev, thiếu key app sẽ có cảnh báo `[i18n] thiếu key` trong console.
- Ngôn ngữ ban đầu lấy từ SuperApp (`getAppLanguage`), không có thì lấy lần chọn trước (`localStorage: homebooking_locale`), mặc định `vi`.

### Giao diện (design system)

- Thư viện giao diện: `homebooking-design` (mã nguồn ở `../hb.core/packages/design`; xem thử component bằng `pnpm dev` trong `../hb.core`). Phần nền không giao diện: `homebooking-kit` (`../hb.core/packages/kit`).
- Mọi giá trị màu, chữ, bo góc, khoảng cách nằm trong `src/app/styles/tokens.css`. Không viết số trực tiếp trong CSS của feature.
- Màu chỉ dùng biến `--app-*`. Màu chính đỏ HomeBooking `#D50027`, nhấn cam `#F37021`, nền `#F6F7F9`, chữ `#333333`. Bo góc `--app-radius` (8px), viên tròn `--app-radius-full`.
- Thứ tự layer CSS: `reset < homebooking < ui < CSS của feature`. CSS trong `shared/ui` bọc `@layer ui { … }`. Bố cục màn dùng `shared/styles/screen.css`.
- Chữ trong ô nhập ≥ 16px (tránh iOS tự zoom). Animation chỉ đổi `transform` / `opacity`.

### Hiệu năng (WebView Android tầm trung)

- Tab đầu import thẳng; mọi tab khác và màn push đều lazy. Thư viện nặng chỉ import trong màn cần nó.
- Danh sách dài dùng `InfiniteList`. Timer / polling chỉ chạy khi `useScreenActive()`, dọn trong `onCleanup`.
- Không ép layout (`clientWidth`, `scrollTop`…) trong `onMount`.

### Git

- Mỗi app là một repo riêng (`hb.main.miniapp`, `hb.partner.miniapp`, `hb.partner.miniapp`), nhánh chính là `main`. Làm việc trên nhánh riêng (`feat/…`, `fix/…`, `refactor/…`), không commit thẳng lên `main`.
- Chạy `pnpm verify` trước khi commit hoặc bàn giao. Không commit `.env.local`, `.env.*.local`.

## Phát hành

Chạy `pnpm deploy:miniapp` tại thư mục dự án. CLI đọc `ejsc.appId` (`homebooking.main`) và `version` từ `package.json`, điền sẵn version tăng patch (`1.0.1` → `1.0.2`), có thể sửa trước khi Enter. Sau đó nhập changelog và token (ẩn khi nhập, chỉ dùng cho lần chạy này, gửi thô trong `Authorization`, không lưu vào file).

```mermaid
flowchart LR
  A["pnpm deploy:miniapp"] --> B["Nhập version / changelog / token"]
  B --> C["Tạm ghi version mới vào package.json"]
  C --> D["pnpm zip → ../build-miniapps/main/homebooking.main.dev|prod-{ddMMyyyyHHmmss}.zip"]
  D --> E["POST {VITE_API_BASE_URL}/miniapp/MiniAppBuild<br/>appId, mabVersion, mabChangeLog, fileDataBase64"]
  E -- "thành công" --> F["Giữ version mới"]
  E -- "lỗi / Ctrl+C" --> G["Khôi phục version cũ"]
```

- Gốc API đọc theo cấu hình Vite production (`.env`, `.env.local`, `.env.production`, `.env.production.local`, biến môi trường), phải là URL tuyệt đối kết thúc bằng `/v1`. Kiểm tra địa chỉ in ra trước khi nhập thông tin.
- Dùng `pnpm deploy:miniapp`, không dùng `pnpm deploy` (lệnh có sẵn của pnpm).
- Node ≥ 22.19 (khuyến nghị 24): CLI bổ sung kho CA của hệ điều hành, vẫn xác minh HTTPS. Lỗi kết nối sẽ in rõ nguyên nhân (chứng chỉ, DNS, từ chối kết nối, quá giờ).
- Có thêm `Dockerfile`, `docker-compose.yml`, `nginx.conf` để chạy bản build qua Nginx.

## Thư viện homebooking-design / homebooking-kit

- Cài từ npm: `"homebooking-design": "^1.0.1"`, `"homebooking-kit": "^0.1.0"`. Mã nguồn ở repo `hb.core` (`packages/design`, `packages/kit`). Sửa thư viện: sửa trong `hb.core`, tăng version, `npm publish`, rồi `pnpm up` ở đây.
- `patches/homebooking-design@1.0.1.patch` và `patches/homebooking-kit@0.1.0.patch` đưa phần API mới từ mã nguồn `hb.core` vào bản npm (vd. `registerIcons`). `pnpm-workspace.yaml` khai báo `patchedDependencies` nên `pnpm install` tự áp dụng; `pnpm-lock.yaml` khoá đúng bản đã vá. Khi bản npm có sẵn các API này thì bỏ bản vá.
- Muốn sửa thư viện và thấy ngay lúc dev: tạm đổi sang `"link:../hb.core/packages/design"`, thêm `server.fs.allow: ['..']` trong `vite.config.ts`. **Đổi lại bản npm trước khi commit** (môi trường build không có thư mục `hb.core`).
- Cấu hình bắt buộc khi dùng homebooking-design (đã có sẵn): `resolve.dedupe: ['solid-js']`, `optimizeDeps.exclude: ['homebooking-design']`, `index.html` khai báo `@layer reset, homebooking, ui;` trước mọi stylesheet.
