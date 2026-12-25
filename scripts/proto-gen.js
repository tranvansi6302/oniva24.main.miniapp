/**
 * Sinh code TypeScript (protobuf-ts) từ các file .proto trong src/protos.
 *   pnpm proto:gen                           sinh lại toàn bộ
 *   pnpm proto:gen user_auth_command.proto   chỉ sinh các file được nêu (tên file hoặc đường dẫn trong src/protos)
 *
 * Mỗi `x.proto` ra `x.ts` (message) và `x.client.ts` (client gRPC, nếu có service) cạnh nó.
 * `result.proto`, `common.proto` và `google/protobuf/*.proto` cũng được sinh để các file khác import `./result`, `./common`, `./google/…`.
 */
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PROTOS = join(ROOT, 'src', 'protos')
const BIN = join(ROOT, 'node_modules', '.bin')
// proto của Google mà các file trong dự án import (protoc có sẵn, ở thư mục include cạnh bản protoc)
const GOOGLE = ['google/protobuf/any.proto', 'google/protobuf/timestamp.proto', 'google/protobuf/wrappers.proto']

const allProtos = readdirSync(PROTOS)
  .filter((f) => f.endsWith('.proto'))
  .sort()

const wanted = process.argv.slice(2).map((a) => a.replaceAll('\\', '/').replace(/^.*src\/protos\//, ''))
const unknown = wanted.filter((w) => !allProtos.includes(w) && !GOOGLE.includes(w))
if (unknown.length) {
  console.error(`Không thấy trong src/protos: ${unknown.join(', ')}`)
  process.exit(1)
}
const files = wanted.length ? wanted : [...allProtos, ...GOOGLE]

console.log(`Sinh ${files.length} file .proto → src/protos`)
const run = spawnSync(
  'protoc',
  ['--ts_out', PROTOS, '--ts_opt', 'optimize_code_size,ts_nocheck,eslint_disable', '--proto_path', PROTOS, '--experimental_allow_proto3_optional', ...files],
  {
    // protoc-gen-ts (plugin) nằm trong node_modules/.bin
    env: { ...process.env, PATH: `${BIN}${delimiter}${process.env.PATH}` },
    encoding: 'utf8',
    shell: process.platform === 'win32',
  },
)
// bỏ cảnh báo "import không dùng" của các file .proto do backend cung cấp (không sửa file của backend)
const stderr = (run.stderr ?? '').split(/\r?\n/).filter((l) => l && !/warning: Import .* is unused|^google\/protobuf\/\w+\.proto is unused|^unused\.$/.test(l))
const text = stderr.join('\n').replace(/\n(google\/protobuf\/\w+\.proto is unused\.)/g, ' $1')
if (run.status !== 0) {
  console.error(text || run.stdout)
  process.exit(run.status ?? 1)
}

// chỉ giữ LF để khỏi lệch dòng khi commit trên Windows
for (const f of readdirSync(PROTOS, { recursive: true })) {
  if (!String(f).endsWith('.ts')) continue
  const p = join(PROTOS, String(f))
  const content = readFileSync(p, 'utf8')
  if (content.includes('\r\n')) writeFileSync(p, content.replaceAll('\r\n', '\n'))
}
console.log('Xong.')
