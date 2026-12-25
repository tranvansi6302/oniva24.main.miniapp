# oniva24.main.miniapp

Mini app **Oniva Main** chạy trong WebView của SuperApp. SolidJS + TypeScript + Vite, giao diện `oniva-design`, phần nền `oniva-kit` (cả hai lấy từ npm).

|                |                                                                                                                                                             |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AppId          | `oniva.main` (`atcorp.appId` trong `package.json`)                                                                                                          |
| Màn hiện có    | **Đăng nhập** (số điện thoại + mật khẩu, `src/features/auth`) khi chưa có phiên; sau đó 2 tab **Trang chủ** và **Cài đặt**, chỉ có chữ ở giữa, chờ thiết kế |
| Bản dịch, icon | API giả `src/core/http/fake-config-api.ts`, dữ liệu mẫu ở `src/core/http/fake-data/` (key `DEMO_…`)                                                         |
| Màu            | đỏ chủ đạo `#E11D2E`, cam `#FF5A3D`, vàng cam `#FFC107`, đen `#111111` (`src/app/styles/tokens.css`)                                                        |

## Đăng nhập thử

Chạy `pnpm dev:mock` rồi đăng nhập bằng số điện thoại `0900000000`, mật khẩu `123456` (mock ở `src/features/auth/mock.ts`). Có backend thì gọi `POST /auth/login` (`src/features/auth/api.ts`, body `{ phone, password }`; hợp đồng thật chưa chốt nên cần chỉnh khi có backend).

## Chạy

Cần Node ≥ 20.19 và pnpm.

```bash
cp .env.example .env   # lần đầu
pnpm install
pnpm dev               # http://localhost:6312
```

## Lệnh

| Lệnh                     | Việc                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `pnpm dev`               | Chạy dev, cổng 6312                                                                |
| `pnpm verify`            | typecheck + lint + check cấu trúc + test. **Chạy trước khi commit**                |
| `pnpm build`             | Build vào `dist/`                                                                  |
| `pnpm zip`               | Build và đóng gói bản dev + prod vào `../build-miniapps/main/` để nộp lên SuperApp |
| `pnpm push "nội dung"`   | Build lại dev + prod, để 2 ZIP mới nhất vào `build/`, commit và push cùng code     |
| `pnpm gen feature <tên>` | Sinh khung chức năng mới                                                           |

## Cấu hình (`.env`)

| Biến                   | Ý nghĩa                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| `VITE_APP_NAME`        | Tên hiển thị                                                                   |
| `VITE_API_BASE_URL`    | Gốc API. **Đang là địa chỉ giả**, chờ backend Oniva                            |
| `VITE_CONFIG_API_MOCK` | `true` (mặc định): bản dịch và icon lấy từ API giả. Có backend thì đặt `false` |

## Cấu trúc

```
src/
├── app/        khung app: khởi động, tab dưới, route, CSS chung
├── core/       http, i18n, cache bản dịch / icon, cầu nối SuperApp
├── features/   mỗi chức năng một thư mục (home, settings), có manifest.ts
└── shared/     component dùng chung
```

Quy tắc code đầy đủ: `CLAUDE.md` và skill `oniva-standards` (các thư mục skill chỉ nằm trên máy, không commit).

## Thư viện core

`oniva-design` và `oniva-kit` publish từ repo `oniva24.core` (không nằm trên git). Cần bản mới thì nâng version trong `package.json` rồi `pnpm install`.
