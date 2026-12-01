import { defineConfig, loadEnv, type Plugin } from 'vite'
import solid from 'vite-plugin-solid'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

type EncodeQr = (text: string, level: 'L' | 'M' | 'Q' | 'H') => boolean[][] | null

/** Chạy dev: in QR của địa chỉ Network ngay dưới danh sách URL để quét bằng điện thoại. */
const networkQr = (): Plugin => ({
  name: 'network-qr',
  configureServer(server) {
    // homebooking-kit ship mã nguồn .ts: nạp qua Vite (biên dịch được TS trong node_modules), không import thẳng trong file config
    const qrModule = server.ssrLoadModule('homebooking-kit/utils/qr-code') as Promise<{ encodeQrCode: EncodeQr }>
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

/**
 * Khung trang chủ vẽ sẵn (src/app/boot-shell.html) chèn vào index.html: WebView hiện giao diện ngay khi CSS vừa nạp,
 * không chờ JS tải + chạy (máy yếu mất vài trăm ms). main.tsx gỡ khung ngay sau lần vẽ đầu của app.
 */
const bootShell = (): Plugin => ({
  name: 'boot-shell',
  async transformIndexHtml(html) {
    const root = process.cwd()
    const [template, vi] = await Promise.all([
      readFile(join(root, 'src/app/boot-shell.html'), 'utf8'),
      readFile(join(root, 'src/core/i18n/locales/vi.json'), 'utf8').then((t) => JSON.parse(t) as Record<string, string>),
    ])
    const escape = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
    const fill = (kind: string, key: string) => {
      // chữ của server (DEMO_…): đánh dấu để script ngay sau khung thay bằng bản dịch app đã lưu lần trước (không hiện chữ cũ lúc build)
      if (kind === 't' && vi[key] !== undefined) return key.startsWith('DEMO_') ? `<span data-boot-t="${key}">${escape(vi[key])}</span>` : escape(vi[key])
      // ảnh / icon KHÔNG nhúng sẵn: nhúng lúc build là bản cũ (hoặc lấy qua cache HTTP của trình duyệt), app thật lại vẽ bản mới từ bộ lưu => hiện cũ rồi nhảy sang mới.
      // Khung chờ chỉ để ô trống nhấp nháy đúng chỗ; ảnh / icon do app vẽ (bản đã lưu hoặc bản mới nhất)
      if (kind === 'img' || kind === 'icon') return ''
      throw new Error(`boot-shell.html: không có {{${kind}:${key}}}`)
    }
    const shell = template
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\{\{(t|img|icon):([\w.-]+)\}\}/g, (_m, kind: string, key: string) => fill(kind, key))
      .replace(/>\s+</g, '><')
      // thẻ ảnh không có src (chỉ còn khung chờ nhấp nháy, không hiện biểu tượng ảnh hỏng)
      .replace(/ src=""/g, '')
      .replace(/url\(''\)/g, 'none')
      .trim()
    // chạy đồng bộ ngay sau khung, trước lần vẽ đầu: lấy chữ app đã lưu (localStorage `boot-texts`, main.tsx ghi) thay vào khung
    const fillTexts = `<script>try{var m=JSON.parse(localStorage.getItem('boot-texts')||'{}');document.querySelectorAll('#boot [data-boot-t]').forEach(function(e){var v=m[e.getAttribute('data-boot-t')];if(v)e.textContent=v})}catch(e){}</script>`
    return html.replace(
      '<div id="root"></div>',
      `<div id="boot" class="app-boot" aria-hidden="true">${shell}</div>\n    ${fillTexts}\n    <div id="root"></div>`,
    )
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
// barrel `homebooking-design` vào đây: nhóm kéo theo cả cây phụ thuộc, mọi component tải chậm sẽ về file này.
const CORE = /node_modules[\\/].*solid-js[\\/]|(?:homebooking-design|packages[\\/]design)[\\/]src[\\/]core[\\/]/

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // gốc API (scheme + host) cho thẻ preconnect trong index.html
  try {
    process.env.VITE_API_ORIGIN = new URL(env.VITE_API_BASE_URL ?? '', env.VITE_DEV_PROXY_TARGET || undefined).origin
  } catch {
    process.env.VITE_API_ORIGIN = 'https://localhost'
  }

  return {
    plugins: [networkQr(), bootShell(), solid()],
    resolve: {
      alias: { '@': '/src' },
      // ép về một bản Solid duy nhất (thư viện và app): hai bản thì component thư viện mất reactivity
      dedupe: ['solid-js'],
    },
    // thư viện ship mã nguồn .tsx: để vite-plugin-solid biên dịch, đừng pre-bundle bằng esbuild
    optimizeDeps: { exclude: ['homebooking-design', 'homebooking-kit'] },
    server: {
      port: 6312,
      host: '0.0.0.0',
      // khi sửa thư viện mà link tạm sang ../hb.core (pnpm link): cho Vite đọc file ngoài thư mục app
      fs: { allow: ['..'] },
      // API test chặn CORS từ localhost: gốc API tương đối (/v1) thì chuyển tiếp qua Vite tới VITE_DEV_PROXY_TARGET.
      // secure: false — server test không gửi kèm chứng chỉ trung gian (Sectigo DV R36), Node báo "unable to verify the first
      // certificate" dù trình duyệt vẫn chạy. Chỉ áp dụng cho proxy lúc dev, bản build không đi qua đây.
      proxy: {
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
