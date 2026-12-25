/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string
  readonly VITE_API_BASE_URL: string
  /** Tự động đăng nhập bằng phiên giả khi mở app (chỉ có tác dụng ở chế độ dev, đặt `true` để bật). */
  readonly VITE_MOCK_AUTH?: string
  /** Gốc gRPC-web của từng service (client sinh từ src/protos tự nối `/<Package.Service>/<rpc>`). */
  readonly VITE_API_ACCOUNT_COMMAND_URL?: string
  readonly VITE_API_ACCOUNTS_URL?: string
  readonly VITE_API_COMMONS_URL?: string
  readonly VITE_API_QUERY_BOOKINGS_URL?: string
  readonly VITE_API_BOOKINGS_URL?: string
  readonly VITE_API_MINIAPPS_URL?: string
  readonly VITE_API_TIMEOUT?: string
  readonly VITE_CONFIG_API_MOCK?: string
  readonly VITE_API_MOCK?: string
  readonly VITE_AUTH_REFRESH_PATH?: string
  readonly VITE_SSO_CALLBACK_URL?: string
  readonly VITE_SSO_APP_CALLBACK_URL?: string
  readonly VITE_SSO_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Phiên bản trong package.json, vite.config.ts gắn lúc build. Đọc qua `env.appVersion`. */
declare const __APP_VERSION__: string
