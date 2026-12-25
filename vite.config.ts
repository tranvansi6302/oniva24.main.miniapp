import { defineConfig, loadEnv, type Plugin } from 'vite'
import solid from 'vite-plugin-solid'
import { readFileSync } from 'node:fs'

/** Phiên bản app (package.json): hiện ở cuối tab Tài khoản qua `env.appVersion`. */
const APP_VERSION = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version

type EncodeQr = (text: string, level: 'L' | 'M' | 'Q' | 'H') => boolean[][] | null

/** Chạy dev: in QR của địa chỉ Network ngay dưới danh sách URL để quét bằng điện thoại. */
const networkQr = (): Plugin => ({
  name: 'network-qr',
  configureServer(server) {
    // oniva-kit ship mã nguồn .ts: nạp qua Vite (biên dịch được TS trong node_modules), không import thẳng trong file config
    const qrModule = server.ssrLoadModule('oniva-kit/utils/qr-code') as Promise<{ encodeQrCode: EncodeQr }>
    const printUrls = server.printUrls
    server.printUrls = () => {
      printUrls()
      const urls = server.resolvedUrls?.network ?? []
      // máy có card ảo (VPN, WSL…) thì ưu tiên IP mạng nhà / công ty
      const url = urls.find((u) => u.includes('//192.168.')) ?? urls.find((u) => u.includes('//10.')) ?? urls[0]
      if (url)
        void qrModule.then(
          (m) => printQr(url, m.encodeQrCode(url, 'L')),
          () => undefined,
        )
    }
  },
})

const printQr = (url: string, qr: boolean[][] | null) => {
  if (!qr) return
  // mỗi ký tự vẽ 2 ô dọc; nền trắng tường minh để quét được cả trên terminal nền tối
  const QUIET = 2
  const dark = (x: number, y: number) => qr[y]?.[x] === true
  const size = qr.length
  const lines: string[] = []
  for (let y = -QUIET; y < size + QUIET; y += 2) {
    let line = ''
    for (let x = -QUIET; x < size + QUIET; x++) {
      const top = dark(x, y)
      const bottom = dark(x, y + 1)
      line += top && bottom ? '█' : top ? '▀' : bottom ? '▄' : ' '
    }
    lines.push(`  \x1b[38;5;16;48;5;231m${line}\x1b[0m`)
  }
  console.log(`\n  Quét để mở ${url}\n\n${lines.join('\n')}\n`)
}

// thư viện nền chạy lúc mở app: gộp một file thay vì hàng chục file rất nhỏ. Không đưa module nào import
// barrel `oniva-design` vào đây: nhóm kéo theo cả cây phụ thuộc, mọi component tải chậm sẽ về file này.
const CORE = /node_modules[\\/].*solid-js[\\/]|(?:oniva-design|packages[\\/]design)[\\/]src[\\/]core[\\/]/

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // gốc API (scheme + host) cho thẻ preconnect trong index.html
  try {
    process.env.VITE_API_ORIGIN = new URL(env.VITE_API_BASE_URL ?? '', env.VITE_DEV_PROXY_TARGET || undefined).origin
  } catch {
    process.env.VITE_API_ORIGIN = 'https://localhost'
  }

  return {
    plugins: [networkQr(), solid()],
    define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
    resolve: {
      alias: { '@': '/src' },
      // ép về một bản Solid duy nhất (thư viện và app): hai bản thì component thư viện mất reactivity
      dedupe: ['solid-js'],
    },
    // thư viện ship mã nguồn .tsx: để vite-plugin-solid biên dịch, đừng pre-bundle bằng esbuild
    optimizeDeps: { exclude: ['oniva-design', 'oniva-kit'] },
    server: {
      port: 6312,
      host: '0.0.0.0',
      // khi sửa thư viện mà link tạm sang ../oniva24.core (pnpm link): cho Vite đọc file ngoài thư mục app
      fs: { allow: ['..'] },
      // API test chặn CORS từ localhost: gốc API tương đối (/v1) thì chuyển tiếp qua Vite tới VITE_DEV_PROXY_TARGET.
      // secure: false — server test không gửi kèm chứng chỉ trung gian (Sectigo DV R36), Node báo "unable to verify the first
      // certificate" dù trình duyệt vẫn chạy. Chỉ áp dụng cho proxy lúc dev, bản build không đi qua đây.
      proxy: {
        // icon / ảnh cấu hình ở máy chủ test không cho CORS từ localhost: lúc dev tải qua Vite (core/http/static-file.ts đổi URL)
        '/test-asset': { target: 'https://homebooking.global', changeOrigin: true, secure: false },
        ...(env.VITE_DEV_PROXY_TARGET
          ? { [new URL(env.VITE_API_BASE_URL ?? '/', 'http://x').pathname]: { target: env.VITE_DEV_PROXY_TARGET, changeOrigin: true, secure: false } }
          : {}),
      },
    },
    build: {
      target: 'es2020',
      rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'core', test: CORE }] } } },
    },
    // worker tạo bằng { type: 'module' } (core/cache/sync.worker.ts)
    worker: { format: 'es' },
  }
})
