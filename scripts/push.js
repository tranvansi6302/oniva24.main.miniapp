/**
 * pnpm push "nội dung commit" — build lại bản dev + prod rồi commit và push cùng code.
 *   1. dừng sớm nếu nhánh trên GitHub có commit mà máy chưa có (cần `git pull` trước)
 *   2. `pnpm zip` (scripts/zip.js); build lỗi thì dừng, không commit gì
 *   3. chép ZIP vào build/ và xoá ZIP cũ, nên repo chỉ còn một bản dev và một bản prod mới nhất
 *   4. commit mọi thay đổi (trừ phần trong .gitignore) và push nhánh hiện tại
 * `git push` thường KHÔNG build lại: muốn kèm bản build mới thì dùng lệnh này.
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { VARIANTS, findZip } from './zip-path.js'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const OUT = join(ROOT, 'build')
const { appId } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).atcorp

const fail = (message) => {
  console.error(`\n${message}`)
  process.exit(1)
}
const run = (command, args) => {
  const r = spawnSync(command, args, { cwd: ROOT, stdio: 'inherit' })
  if (r.status !== 0) fail(`Dừng lại vì lệnh lỗi: ${basename(command)} ${args[0]}`)
}
const read = (...args) => {
  const r = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' })
  if (r.status !== 0) fail(r.stderr || `git ${args[0]} lỗi`)
  return r.stdout.trim()
}

const branch = read('branch', '--show-current')
if (!branch) fail('Đang không đứng ở nhánh nào, hãy `git switch <nhánh>` trước.')

if (read('ls-remote', '--heads', 'origin', `refs/heads/${branch}`)) {
  run('git', ['fetch', '--quiet', 'origin', branch])
  if (read('rev-list', '--count', 'HEAD..FETCH_HEAD') !== '0') fail(`GitHub có commit mới trên ${branch}, hãy \`git pull\` trước rồi chạy lại.`)
}

run(process.execPath, [join(ROOT, 'scripts', 'zip.js')])

const zips = VARIANTS.map((variant) => findZip(ROOT, appId, variant))
mkdirSync(OUT, { recursive: true })
for (const name of readdirSync(OUT)) if (name.startsWith(`${appId}.`) && name.endsWith('.zip')) rmSync(join(OUT, name))
for (const zip of zips) copyFileSync(zip, join(OUT, basename(zip)))

run('git', ['add', '-A'])
run('git', ['commit', '-m', process.argv.slice(2).join(' ').trim() || 'chore: cập nhật bản build dev + prod'])
run('git', ['push', '-u', 'origin', branch])

console.log(`\nĐã push ${branch} kèm:\n${zips.map((zip) => `  build/${basename(zip)}`).join('\n')}`)
