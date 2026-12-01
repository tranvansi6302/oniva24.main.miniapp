import icons from './fake-data/config-icon.json'
import langs from './fake-data/lang.json'

/**
 * API GIẢ cho bản dịch và icon: HomeBooking chưa có backend nên trả JSON mẫu (fake-data/*.json) đúng envelope
 * `{ statusCode, isSuccess, data }`, sau một độ trễ nhỏ. Chạy được cả trong bản build và Web Worker.
 * Có backend thật: đặt `VITE_CONFIG_API_MOCK=false` rồi khai báo VITE_API_BASE_URL, không phải sửa code.
 */
const FAKE: Record<string, unknown> = {
  '/common/Lang': langs,
  '/common/ConfigIcon/public': icons,
}
const DELAY_MS = 150

export const fakeConfigFetch: typeof fetch = async (input) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  const path = url.replace(/[?#].*$/, '')
  const key = Object.keys(FAKE).find((k) => path.endsWith(k))
  await new Promise((r) => setTimeout(r, DELAY_MS))
  const body = key ? FAKE[key] : { statusCode: 404, isSuccess: false, message: 'API giả chưa có đường dẫn này' }
  return new Response(JSON.stringify(body), { status: key ? 200 : 404, headers: { 'Content-Type': 'application/json' } })
}
