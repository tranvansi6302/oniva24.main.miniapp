// Tách thời gian khởi động một app trong Ejsc Dev: tải file, chạy JS, API, lần vẽ đầu, animation.
//   node breakdown.mjs <url app> <url file tĩnh cùng origin> [cold]
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'

const ADB = join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe')
const APP = 'homebooking.host'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const adb = (...a) =>
  execFileSync(ADB, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    .replace(/\r/g, '')
    .trim()
const URL = process.argv[2]
const BLANK = process.argv[3]
const cold = process.argv[4] === 'cold'

async function open() {
  if (cold) adb('shell', `pm clear ${APP}`)
  adb('shell', `am start -S -W -n ${APP}/.MainActivity --es url '${BLANK}' --ez hud false --es bar off`)
  for (let i = 0; i < 80; i++) {
    await sleep(250)
    const pid = adb('shell', `pidof ${APP} || true`).split(/\s+/)[0]
    const s = pid && adb('shell', 'cat /proc/net/unix').match(new RegExp(`webview_devtools_remote_${pid}\\b`))?.[0]
    if (!s) continue
    try {
      adb('forward', '--remove', 'tcp:9333')
    } catch {}
    adb('forward', 'tcp:9333', `localabstract:${s}`)
    try {
      const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null })
      const page = (await browser.pages()).find((p) => p.url().includes('localhost'))
      if (page) return { browser, page }
      await browser.disconnect()
    } catch {}
  }
}

// lần 1 để có cache (nếu đo "mở lại"), lần 2 là lần đo
if (!cold) {
  const w = await open()
  await w.page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await sleep(8000)
  await w.browser.disconnect()
}
const { browser, page } = await open()
await page.evaluateOnNewDocument(
  `window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true }) } catch {}`,
)
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(6000)
const r = await page.evaluate(() => {
  const res = performance.getEntriesByType('resource')
  const local = res.filter((e) => e.name.includes('localhost'))
  const api = res.filter((e) => !e.name.includes('localhost') && /query|command/.test(e.name))
  const img = res.filter((e) => e.initiatorType === 'img')
  const n = performance.getEntriesByType('navigation')[0]
  const anims = document
    .getAnimations()
    .map((a) => (a.animationName || a.constructor.name) + ' @' + (a.effect?.target?.className?.toString?.().slice(0, 40) || a.effect?.target?.tagName))
  const count = {}
  for (const a of anims) count[a] = (count[a] || 0) + 1
  return {
    html: [Math.round(n.responseStart), Math.round(n.responseEnd)],
    dcl: Math.round(n.domContentLoadedEventEnd),
    localFiles: local.length,
    localFirst: Math.round(Math.min(...local.map((e) => e.startTime))),
    localLast: Math.round(Math.max(...local.map((e) => e.responseEnd))),
    slowestLocal: local
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 5)
      .map((e) => `${Math.round(e.startTime)}→${Math.round(e.responseEnd)} ${e.name.split('/').pop()}`),
    fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
    apis: api.map((e) => `${Math.round(e.startTime)}→${Math.round(e.responseEnd)} ${e.name.split('/').pop().slice(0, 40)}`).slice(0, 12),
    imgs: img.length,
    firstImg: Math.round(Math.min(...img.map((e) => e.startTime))),
    longtasks: window.__lt.slice(0, 15),
    anims: Object.entries(count)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8),
    dom: document.getElementsByTagName('*').length,
  }
})
console.log(JSON.stringify(r, null, 1))
await browser.disconnect()
adb('shell', `am force-stop ${APP}`)
