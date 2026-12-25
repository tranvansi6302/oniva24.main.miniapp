/** Địa chỉ máy chủ của từng bản `pnpm zip`, đè lên .env.production. */
const server = (base) => ({
  VITE_API_BASE_URL: base,
  VITE_API_COMMONS_URL: `${base}/query/commons`,
  VITE_API_ACCOUNTS_URL: `${base}/query/accounts`,
  VITE_API_QUERY_BOOKINGS_URL: `${base}/query/bookings`,
  VITE_API_MINIAPPS_URL: `${base}/query/miniapps`,
  VITE_API_ACCOUNT_COMMAND_URL: `${base}/command/account`,
  VITE_API_BOOKINGS_URL: `${base}/command/booking`,
  VITE_CONFIG_API_MOCK: 'true',
})

export const VARIANT_ENV = {
  dev: server('https://8588b188f716dea5f0087dfd4bb1d5b1.oniva24.net/api-test-oniva24'),
  prod: server('https://8588b188f716dea5f0087dfd4bb1d5b1.oniva24.net/oniva24'),
}
