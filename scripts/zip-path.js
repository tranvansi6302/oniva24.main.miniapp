/**
 * Nơi đặt file ZIP của mini app: thư mục build CHUNG của workspace (cạnh các thư mục app), mỗi app một thư mục con:
 *   <workspace>/build-miniapps/<main|student|lecture>/<appId>.<dev|prod>-<ddMMyyyyHHmmss>.zip
 * vd. build-miniapps/main/homebooking.main.dev-29112026215800.zip. Mỗi lần `pnpm zip` xoá ZIP cũ của app rồi tạo lại bản dev + prod.
 * Đổi chỗ khác bằng biến môi trường HOMEBOOKING_BUILD_DIR (thay cho <workspace>/build-miniapps).
 */
import { existsSync, readdirSync, rmSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const VARIANTS = ['dev', 'prod']

/** 'homebooking.main' → 'main' */
const folderOf = (appId) => appId.replace(/^homebooking./, '')

export const buildDir = (root, appId) =>
  join(process.env.HOMEBOOKING_BUILD_DIR ? resolve(process.env.HOMEBOOKING_BUILD_DIR) : resolve(root, '..', 'build-miniapps'), folderOf(appId))

const pad = (n) => String(n).padStart(2, '0')

/** Giờ máy dạng ddMMyyyyHHmmss. */
export const timestamp = (d = new Date()) =>
  `${pad(d.getDate())}${pad(d.getMonth() + 1)}${d.getFullYear()}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`

export const zipPath = (root, appId, variant, stamp) => join(buildDir(root, appId), `${appId}.${variant}-${stamp}.zip`)

const zipsOf = (root, appId, variants = VARIANTS) => {
  const dir = buildDir(root, appId)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => variants.some((v) => name.startsWith(`${appId}.${v}-`) && name.endsWith('.zip')))
    .map((name) => join(dir, name))
}

/** Xoá ZIP cũ của app (mặc định cả dev và prod). */
export const clearZips = (root, appId, variants = VARIANTS) => {
  for (const file of zipsOf(root, appId, variants)) rmSync(file, { force: true })
}

/** ZIP mới nhất của một bản (dev / prod). Không có thì ném lỗi ENOENT. */
export const findZip = (root, appId, variant) => {
  // tên theo ddMMyyyy không sắp xếp được theo chữ, nên lấy theo thời gian sửa file
  const found = zipsOf(root, appId, [variant]).sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs)
  if (!found.length) throw Object.assign(new Error(`ENOENT: chưa có ZIP ${appId}.${variant}-*.zip trong ${buildDir(root, appId)}`), { code: 'ENOENT' })
  return found.at(-1)
}
