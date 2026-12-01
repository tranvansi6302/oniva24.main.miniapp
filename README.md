# hb.main.miniapp

Mini app **HomeBooking Main** chạy trong WebView của SuperApp. SolidJS + TypeScript + Vite, giao diện `homebooking-design`, phần nền `homebooking-kit` (cả hai lấy từ npm).

|                |                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------- |
| AppId          | `homebooking.main` (`ejsc.appId` trong `package.json`)                                              |
| Màn hiện có    | 2 tab: **Trang chủ** và **Cài đặt**, chỉ có chữ ở giữa, chờ thiết kế                                |
| Bản dịch, icon | API giả `src/core/http/fake-config-api.ts`, dữ liệu mẫu ở `src/core/http/fake-data/` (key `DEMO_…`) |
| Màu            | xanh rêu `#003F3C`, cam `#F4A263` (`src/app/styles/tokens.css`)                                     |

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
| `pnpm gen feature <tên>` | Sinh khung chức năng mới                                                           |

## Cấu hình (`.env`)

| Biến                   | Ý nghĩa                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| `VITE_APP_NAME`        | Tên hiển thị                                                                   |
| `VITE_API_BASE_URL`    | Gốc API. **Đang là địa chỉ giả**, chờ backend HomeBooking                      |
| `VITE_CONFIG_API_MOCK` | `true` (mặc định): bản dịch và icon lấy từ API giả. Có backend thì đặt `false` |

## Cấu trúc

```
src/
├── app/        khung app: khởi động, tab dưới, route, CSS chung
├── core/       http, i18n, cache bản dịch / icon, cầu nối SuperApp
├── features/   mỗi chức năng một thư mục (home, settings), có manifest.ts
└── shared/     component dùng chung
```

Quy tắc code đầy đủ: `CLAUDE.md` và skill `homebooking-standards` (các thư mục skill chỉ nằm trên máy, không commit).

## Thư viện core

`homebooking-design` và `homebooking-kit` publish từ repo `hb.core` (không nằm trên git). Cần bản mới thì nâng version trong `package.json` rồi `pnpm install`.
