/**
 * pnpm zip — build và đóng gói CẢ HAI bản của mini app trong một lệnh:
 *   dev  (máy chủ test)       → <workspace>/build-miniapps/<app>/<appId>.dev-<ddMMyyyyHHmmss>.zip
 *   prod (máy chủ chính thức) → <workspace>/build-miniapps/<app>/<appId>.prod-<ddMMyyyyHHmmss>.zip
 * (xem scripts/zip-path.js). Trước khi build xoá ZIP cũ của app, nên thư mục chỉ còn bản mới nhất.
 *
 * Mỗi bản chạy `vite build --mode production` (đọc `.env.production`) rồi đè biến trong scripts/zip-env.js
 * (biến môi trường của tiến trình thắng file .env). Đổi địa chỉ máy chủ: sửa scripts/zip-env.js.
 * ZIP: index.html nằm ở gốc, nén deflate mức cao nhất; appId lấy từ `atcorp.appId` trong package.json.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateRawSync } from 'node:zlib'
import { VARIANT_ENV } from './zip-env.js'
import { VARIANTS, buildDir, clearZips, timestamp, zipPath } from './zip-path.js'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const DIST = join(ROOT, 'dist')
const VITE = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js')

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

const now = new Date()
const DOS_TIME = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
const DOS_DATE = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
const UTF8_NAMES = 0x0800
const DEFLATE = 8
const VERSION_NEEDED = 20

const makeZip = (entries) => {
  const locals = []
  const centrals = []
  let offset = 0
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name)
    const packed = deflateRawSync(data, { level: 9 })
    const shared = Buffer.alloc(26)
    shared.writeUInt16LE(VERSION_NEEDED, 0)
    shared.writeUInt16LE(UTF8_NAMES, 2)
    shared.writeUInt16LE(DEFLATE, 4)
    shared.writeUInt16LE(DOS_TIME, 6)
    shared.writeUInt16LE(DOS_DATE, 8)
    shared.writeUInt32LE(crc32(data), 10)
    shared.writeUInt32LE(packed.length, 14)
    shared.writeUInt32LE(data.length, 18)
    shared.writeUInt16LE(nameBuf.length, 22)

    const local = Buffer.alloc(4)
    local.writeUInt32LE(0x04034b50, 0)
    locals.push(local, shared, nameBuf, packed)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(VERSION_NEEDED, 4)
    shared.copy(central, 6)
    central.writeUInt32LE(offset, 42)
    centrals.push(central, nameBuf)

    offset += local.length + shared.length + nameBuf.length + packed.length
  }

  const directory = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, directory, end])
}

const pack = (out) => {
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('Không có dist/index.html sau khi build.')
  const entries = walk(DIST).map((file) => ({ name: relative(DIST, file).replaceAll('\\', '/'), data: readFileSync(file) }))
  const zip = makeZip(entries)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, zip)
  return `  ${relative(ROOT, out)}  ${(zip.length / 1024).toFixed(1)} KB (${entries.length} file)`
}

const appId = pkg.atcorp.appId
const stamp = timestamp(now)
clearZips(ROOT, appId)

const done = []
for (const variant of VARIANTS) {
  console.log(`\n== ${appId} ${variant} ==`)
  rmSync(DIST, { recursive: true, force: true })
  const r = spawnSync(process.execPath, [VITE, 'build', '--mode', 'production'], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, ...VARIANT_ENV[variant] },
  })
  if (r.status !== 0) process.exit(r.status ?? 1)
  done.push(pack(zipPath(ROOT, appId, variant, stamp)))
}

console.log(`\n${buildDir(ROOT, appId)}\n${done.join('\n')}\n`)
