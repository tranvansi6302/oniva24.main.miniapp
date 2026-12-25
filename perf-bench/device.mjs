// Đo khởi động v1 / v2 trong WebView của Atcorp Dev trên máy Android (máy ảo hoặc máy thật) qua adb.
//   node device.mjs <config.json> [runs] [chỉ-bản-có-tên-bắt-đầu-bằng]
//   config.json: { "readyText": "chữ của phần tử báo màn đầu đã xong", "apps": [{ "name", "url", "blank" }] }
// Hai kiểu mở:
//   lạnh = mở lần đầu: xoá dữ liệu Atcorp Dev (cache HTTP, localStorage, IndexedDB đều trống)
//   ấm   = mở lại: tắt hẳn tiến trình rồi mở lại, giữ dữ liệu đã lưu (bản dịch, icon, cache HTTP)
// "Sẵn sàng" = ô tìm kiếm đầu trang chủ NHÌN THẤY được: trong khung nhìn, không bị ẩn / trong suốt,
// và không bị lớp nào che (elementFromPoint tại tâm trúng nó).
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'

const ADB = join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe')
const APP = 'oniva.host'
const PORT = 9333
const CONFIG = JSON.parse(readFileSync(process.argv[2] || 'bench.config.json', 'utf8'))
const RUNS = Number(process.argv[3] || 6)
const ONLY = process.argv[4] // tên (đầu) một bản để đo riêng
// blank: một file tĩnh cùng origin (không phải đường dẫn lạ: vite preview sẽ trả index.html và app chạy trước)
const APPS = CONFIG.apps
const READY_TEXT = CONFIG.readyText

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const adb = (...a) => execFileSync(ADB, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).replace(/\r/g, '')
const sh = (c) => adb('shell', c).trim()
const median = (a) => {
  const s = a.filter(Number.isFinite).sort((x, y) => x - y)
  return s.length ? s[s.length >> 1] : NaN
}

const INIT = `
if (document.contentType === 'text/html') {
  // Giả lập bridge của SuperApp thật như nhau cho cả hai bản: người dùng khách, tiếng Việt, trả lời ngay.
  // Không có nó, mock-bridge của v1 tự đăng nhập bằng tài khoản mẫu (token hết hạn) và bật hộp thoại "đăng nhập lại".
  window.__bridgeCalls = [];
  window.AtcorpBridge = {
    postMessage(msg) {
      let req = {};
      try { req = JSON.parse(msg) } catch {}
      window.__bridgeCalls.push(req.method);
      const data = req.method === 'getUserInfo' ? { isLoggedIn: false } : req.method === 'getAppLanguage' ? { language: 'vi' } : {};
      setTimeout(() => window.atcorp && window.atcorp._onNativeResponse && window.atcorp._onNativeResponse(req.id, { success: true, data }), 0);
    },
  };
  window.__m = { lt: 0 };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true }) } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lt += Math.max(0, e.duration - 50) }).observe({ type: 'longtask', buffered: true }) } catch {}
  const TEXT = ${JSON.stringify(READY_TEXT)};
  const visible = () => {
    // rẻ trước: chưa có chữ trong trang thì thôi, không ép tính layout
    if (!document.body || !document.body.textContent.includes(TEXT)) return false;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.data.includes(TEXT)) continue;
      const el = n.parentElement;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue;
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (hit && (hit === el || el.contains(hit) || hit.contains(el))) return true;
    }
    return false;
  };
  // "Sẵn sàng" = lúc khung hình có ô tìm kiếm nhìn thấy được THẬT SỰ lên màn: khi phát hiện nhìn thấy được, chèn một
  // dấu chấm có elementtiming; trình duyệt báo renderTime đúng lúc khung hình chứa nó được hiển thị.
  window.__m.paints = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.identifier === 'bench-ready') window.__m.paints.push(e.renderTime || e.startTime) }).observe({ type: 'element', buffered: true }) } catch {}
  const timer = setInterval(() => {
    if (window.__m.visibleAt || !visible()) return;
    clearInterval(timer);
    window.__m.visibleAt = performance.now();
    const dot = document.createElement('span');
    dot.setAttribute('elementtiming', 'bench-ready');
    dot.textContent = '.';
    dot.style.cssText = 'position:fixed;left:0;bottom:0;z-index:2147483647;font:10px sans-serif;color:#000;pointer-events:none';
    document.body.appendChild(dot);
  }, 100);
}`

async function attach() {
  for (let i = 0; i < 80; i++) {
    await sleep(250)
    const pid = sh(`pidof ${APP} || true`).split(/\s+/)[0]
    const socket = pid && sh('cat /proc/net/unix').match(new RegExp(`webview_devtools_remote_${pid}\\b`))?.[0]
    if (!socket) continue
    try {
      adb('forward', '--remove', `tcp:${PORT}`)
    } catch {}
    adb('forward', `tcp:${PORT}`, `localabstract:${socket}`)
    for (let j = 0; j < 40; j++) {
      try {
        const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${PORT}`, defaultViewport: null })
        const page = (await browser.pages()).find((p) => p.url().includes('localhost'))
        if (page) return { browser, page }
        await browser.disconnect()
      } catch {}
      await sleep(250)
    }
  }
  throw new Error('Không nối được WebView của Atcorp Dev')
}

const metricsOf = async (cdp) => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))

/** Mở Atcorp Dev ở trang trống cùng origin với app (để giữ cache / storage của app), gắn bộ đo, rồi mở app. */
async function measure(app, cold) {
  const url = app.url
  if (cold) sh(`pm clear ${APP}`)
  sh(`am start -S -W -n ${APP}/.MainActivity --es url '${app.blank}' --ez hud false --es bar off`)
  const { browser, page } = await attach()
  const cdp = await page.createCDPSession()
  await cdp.send('Performance.enable')
  await page.evaluateOnNewDocument(INIT)
  const before = await metricsOf(cdp)
  await page.goto(url, { waitUntil: 'load', timeout: 90000 })
  await page.waitForFunction(() => window.__m && window.__m.visibleAt && window.__m.paints.length, { timeout: 60000, polling: 100 }).catch(() => {})
  await sleep(3000)
  const after = await metricsOf(cdp)
  const m = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0]
    const mm = window.__m
    const paint = mm.paints.length ? Math.min(...mm.paints) : NaN
    return {
      ...mm,
      paint,
      ready: Math.max(mm.visibleAt ?? NaN, paint),
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      dcl: n.domContentLoadedEventEnd,
      ua: navigator.userAgent,
      anims: document.getAnimations().length,
      cores: navigator.hardwareConcurrency,
      mem: navigator.deviceMemory,
      bridge: (window.__bridgeCalls || []).join(','),
    }
  })
  m.script = (after.ScriptDuration - before.ScriptDuration) * 1000
  m.heap = after.JSHeapUsedSize / 1048576
  await browser.disconnect()
  return m
}

if (ONLY) APPS.splice(0, APPS.length, ...APPS.filter((a) => a.name.startsWith(ONLY)))
const results = { cold: {}, warm: {} }
let info
for (let r = 0; r < RUNS; r++) {
  for (const app of r % 2 ? [...APPS].reverse() : APPS) {
    // lạnh trước, rồi ngay sau đó mở lại (ấm) cùng app: dữ liệu đã lưu là của chính lần lạnh đó
    for (const kind of ['cold', 'warm']) {
      const m = await measure(app, kind === 'cold')
      info ??= m
      ;(results[kind][app.name] ??= []).push(m)
      process.stderr.write(`${app.name} ${kind === 'cold' ? 'lạnh' : 'ấm  '} #${r + 1}: sẵn sàng ${Math.round(m.ready)} ms, FCP ${Math.round(m.fcp)} ms\n`)
    }
  }
}
sh(`am force-stop ${APP}`)

const fmt = (vals, unit) => {
  const v = median(vals)
  if (!Number.isFinite(v)) return '—'
  const s = vals.filter(Number.isFinite).sort((a, b) => a - b)
  const d = (x) => (unit === 'MB' ? x.toFixed(1) : Math.round(x))
  return `${d(v)} ${unit} (${d(s[0])}–${d(s[s.length - 1])})`
}
console.log(
  `Thiết bị: ${info.cores} nhân, ${info.mem ?? '?'} GB · ${info.ua.match(/Android [\d.]+/)?.[0]} · WebView ${info.ua.match(/Chrome\/([\d.]+)/)?.[1]} · bridge calls: ${info.bridge} · ${RUNS} lần, trung vị (thấp nhất–cao nhất)`,
)
const rows = [
  ['Trang chủ sẵn sàng', 'ready', 'ms'],
  ['  · lúc nhìn thấy được', 'visibleAt', 'ms'],
  ['  · lúc khung hình đó lên màn', 'paint', 'ms'],
  ['Vẽ đầu tiên (FCP)', 'fcp', 'ms'],
  ['Thời gian chạy JS', 'script', 'ms'],
  ['Luồng chính bị chặn', 'lt', 'ms'],
  ['Bộ nhớ JS', 'heap', 'MB'],
  ['Animation đang chạy (sau 3s)', 'anims', ''],
]
for (const kind of ['cold', 'warm']) {
  console.log(`\n${kind === 'cold' ? 'MỞ LẦN ĐẦU (lạnh)' : 'MỞ LẠI (ấm)'}`)
  console.log(['Chỉ số', ...APPS.map((a) => a.name)].join(' | '))
  for (const [label, k, unit] of rows)
    console.log(
      [
        label,
        ...APPS.map((a) =>
          fmt(
            results[kind][a.name].map((x) => x[k]),
            unit,
          ),
        ),
      ].join(' | '),
    )
}
