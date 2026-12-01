
/**
 * Cấu hình đọc từ .env, đã kiểm tra kiểu. Code khác chỉ đọc `env`, không đọc `import.meta.env` trực tiếp.
 */
const raw = import.meta.env

const required = (name: keyof ImportMetaEnv): string => {
  const v = raw[name]?.trim()
  if (!v) throw new Error(`Thiếu biến môi trường ${name} (xem .env)`)
  return v
}

const int = (v: string | undefined, fallback: number) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

const apiBaseUrl = required('VITE_API_BASE_URL').replace(/\/+$/, '')

export const env = {
  appName: raw.VITE_APP_NAME?.trim() || 'HomeBooking',
  apiBaseUrl,
  /** URL backend tuyệt đối dùng để mở SSO; không đi qua Vite proxy vì cookie correlation phải thuộc domain backend. */
  ssoApiBaseUrl: raw.VITE_SSO_API_BASE_URL?.trim().replace(/\/+$/, '') || apiBaseUrl,
  apiTimeout: int(raw.VITE_API_TIMEOUT, 15_000),
  /** Bản dịch + icon lấy từ API giả (mọi bản, kể cả build). Mặc định bật; đặt `false` khi có backend. */
  configApiMock: raw.VITE_CONFIG_API_MOCK !== 'false',
  /** Dữ liệu giả chỉ bật khi chạy dev: bản build không bao giờ dùng mock. */
  apiMock: raw.DEV && raw.VITE_API_MOCK === 'true',
  /**
   * Trang FE nhận kết quả đăng nhập SSO (Google): gửi làm `callbackUrl` khi mở GET /auth/Google/login.
   * Phải KHỚP NGUYÊN VĂN một URL trong allow-list của backend (scheme, host, port, dấu / cuối đều tính).
   * Không khai báo thì dùng origin đang chạy.
   */
  ssoCallbackUrl: raw.VITE_SSO_CALLBACK_URL?.trim() || (typeof location === 'undefined' ? '' : location.origin),
  /** callbackUrl khi chạy trong SuperApp (host mở trình duyệt hệ thống, bắt scheme này rồi trả về app). Phải nằm trong allow-list. */
  ssoAppCallbackUrl: raw.VITE_SSO_APP_CALLBACK_URL?.trim() || 'homebooking://oauth/callback',
  authRefreshPath: raw.VITE_AUTH_REFRESH_PATH?.trim() || '',
} as const
