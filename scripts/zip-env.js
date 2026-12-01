/** Biến môi trường của từng bản `pnpm zip`, đè lên .env.production. TODO: điền máy chủ HomeBooking khi có. */
export const VARIANT_ENV = {
  dev: { VITE_API_BASE_URL: 'https://api.example.invalid/v1', VITE_CONFIG_API_MOCK: 'true' },
  prod: { VITE_API_BASE_URL: 'https://api.example.invalid/v1', VITE_CONFIG_API_MOCK: 'true' },
}
