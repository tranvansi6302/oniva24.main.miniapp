/**
 * Kiểm tra quy tắc trong CLAUDE.md. Lỗi thì thoát mã 1; cảnh báo chỉ in ra.
 *   pnpm check:structure
 */
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../src', import.meta.url))

// component giao diện của oniva-design: chỉ shared/ui được import. Khung điều hướng: chỉ app/
const ONIVA_SHELL = ['NavStack', 'TabBarView', 'Toaster', 'Page']
const ONIVA_VISUAL = [
  'ActionSheet',
  'Alert',
  'Badge',
  'BottomSheet',
  'Button',
  'Checkbox',
  'Chips',
  'ContextMenu',
  'DatePicker',
  'Drawer',
  'EmptyState',
  'Icon',
  'ImageViewer',
  'InfiniteList',
  'ListItem',
  'ListSection',
  'OtpInput',
  'PullToRefresh',
  'RadioGroup',
  'SearchBar',
  'SegmentedControl',
  'Select',
  'Skeleton',
  'SkeletonList',
  'Slider',
  'Spinner',
  'Stepper',
  'SwipeableRow',
  'TabBar',
  'Tabs',
  'Tag',
  'Text',
  'TextField',
  'Toast',
  'Toggle',
  'WheelPicker',
]
const LOWERCASE_TSX = new Set(['main.tsx', 'routes.tsx'])
const BANNED_NAMES = /^(parts|bits|misc|helpers|common|utils|chrome|index)\./
// file .ts được phép trong một feature (ngoài screens/, components/)
const FEATURE_TS = /^(api|types|mock|state|constants|validation|[a-z0-9-]+)(\.test)?\.ts$/

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
const errors = []
const warnings = []
const err = (file, msg) => errors.push(`${file}: ${msg}`)
const warn = (file, msg) => warnings.push(`${file}: ${msg}`)

for (const abs of walk(SRC)) {
  const file = relative(SRC, abs).replaceAll('\\', '/')
  const name = basename(file)
  const text = /\.(tsx?|css)$/.test(name) ? readFileSync(abs, 'utf8') : ''
  const layer = file.split('/')[0]
  const own = layer === 'features' ? file.split('/')[1] : null

  // protos/: .proto của backend + code protobuf-ts sinh tự động (pnpm proto:gen), tên file theo backend, không kiểm tra
  if (layer === 'protos') continue

  // ── icon SVG: chỉ <svg> + hình vẽ. Mỗi icon được chèn nguyên văn vào DOM (innerHTML) và nằm trong JS khởi động,
  // nên metadata (vd. khối C2PA 8 KB do công cụ xuất ảnh nhúng vào) làm nặng bundle và chậm vẽ trên máy yếu ──
  if (file.startsWith('assets/icons/') && name.endsWith('.svg')) {
    const svg = readFileSync(abs, 'utf8')
    if (/<metadata|<!--|c2pa/i.test(svg)) err(file, 'icon còn metadata / comment: chỉ giữ <svg> và hình vẽ')
    if (svg.length > 3 * 1024) err(file, `icon nặng ${(svg.length / 1024).toFixed(1)} KB (> 3 KB): làm sạch / tối giản SVG`)
  }

  // ── mở màn thẳng trong onClick: màn chỉ bắt đầu dựng khi nhả tay (chậm, khựng). Nút mở màn dùng prop `to` ──
  if ((layer === 'features' || layer === 'shared') && name.endsWith('.tsx') && /onClick=\{\s*\(\w*\)\s*=>\s*\{?\s*(void\s+)?stack\.(push|replace)\(/.test(text))
    err(file, 'mở màn thẳng trong onClick: dùng prop `to={() => routes.xxx()}` của Button / ListItem / LinkButton / MenuTile (hoặc {...stack.link(...)})')

  // ── tên file, thư mục ──
  if (BANNED_NAMES.test(name)) err(file, 'tên chung chung (hoặc file index gom export), đặt theo đúng nội dung')
  if (name.endsWith('.tsx') && !LOWERCASE_TSX.has(name) && !/^[A-Z][A-Za-z0-9]*(\.test)?\.tsx$/.test(name)) err(file, 'file component phải PascalCase')
  if (name.endsWith('.ts') && !/^[a-z0-9-]+(\.[a-z]+)*\.ts$/.test(name)) err(file, 'file .ts phải kebab-case')
  for (const part of file.split('/').slice(0, -1)) if (!/^[a-z0-9-]+$/.test(part)) err(file, `thư mục "${part}" phải kebab-case`)

  // ── vị trí trong feature ──
  if (own) {
    const rest = file.split('/').slice(2)
    if (rest[0] === 'screens' && name.endsWith('.tsx') && !/(Screen|Sheet|Dialog)(\.test)?\.tsx$/.test(name))
      err(file, 'file trong screens/ phải có hậu tố Screen / Sheet / Dialog')
    if (rest.length === 1 && name.endsWith('.tsx')) err(file, 'component của feature đặt trong screens/ hoặc components/')
    if (rest.length === 1 && name.endsWith('.ts') && !FEATURE_TS.test(name)) err(file, 'file .ts ở gốc feature: api.ts, types.ts, mock.ts, state.ts…')
    if (rest.length === 1 && name.endsWith('.css') && name !== `${own}.css`) warn(file, `CSS của feature nên tên ${own}.css`)
  }
  if (name === 'mock.ts' && !own && !file.startsWith('core/http/')) err(file, 'mock.ts chỉ đặt ở features/<tên>/mock.ts (app/mocks.ts tự nạp)')

  // ── import ──
  if (/\.tsx?$/.test(name) && !name.endsWith('.d.ts')) {
    const specs = [...text.matchAll(/(?:from\s+|import\s*\(\s*|^import\s+)['"]([^'"]+)['"]/gm)].map((m) => m[1])
    for (const s of specs) {
      if (s.startsWith('../')) err(file, `dùng @/ thay cho "${s}"`)
      if (s === 'oniva-kit/http/mock' && name !== 'mock.ts' && file !== 'app/mocks.ts' && !file.startsWith('core/http/') && !file.startsWith('core/grpc/'))
        err(file, 'chỉ mock.ts được import oniva-kit/http/mock')
      if (!s.startsWith('@/')) continue
      const t = s.slice(2)
      if (layer === 'core' && !t.startsWith('core/') && !t.startsWith('protos/')) err(file, `core không được import "${s}"`)
      if (layer === 'shared' && t.startsWith('features/')) err(file, `shared không được import "${s}"`)
      if (layer === 'shared' && t.startsWith('app/') && t !== 'app/routes') err(file, `shared chỉ được import @/app/routes, không phải "${s}"`)
      if (layer === 'features') {
        if (t.startsWith('app/') && t !== 'app/routes' && !t.startsWith('app/shell/'))
          err(file, `feature chỉ được import @/app/routes và @/app/shell, không phải "${s}"`)
        if (t.startsWith('features/') && t.split('/')[1] !== own) err(file, `feature không import feature khác: "${s}" (chuyển phần dùng chung lên shared/)`)
      }
    }
    for (const m of text.matchAll(/import\s+\{([^}]*)\}\s+from\s+['"]oniva-design(?:\/core)?['"]/g)) {
      for (const part of m[1].split(',')) {
        const id = part
          .trim()
          .replace(/^type\s+/, '')
          .split(/\s+/)[0]
        if (ONIVA_SHELL.includes(id) && layer !== 'app') err(file, `${id} chỉ dùng trong app/`)
        if (ONIVA_VISUAL.includes(id) && !file.startsWith('shared/ui/')) err(file, `dùng @/shared/ui/${id} thay vì import ${id} trực tiếp từ oniva-design`)
      }
    }
    // REST: chỉ core/http gọi mạng
    if (!file.startsWith('core/http/') && !file.startsWith('core/native/') && !name.includes('.test.') && /\bfetch\s*\(/.test(text))
      err(file, 'gọi API qua `api` (@/core/http/api), không gọi fetch trực tiếp')
    if (
      !file.startsWith('core/config/') &&
      !file.startsWith('core/http/') &&
      file !== 'main.tsx' &&
      file !== 'app/mocks.ts' &&
      /import\.meta\.env\.VITE_/.test(text)
    )
      err(file, 'đọc cấu hình qua `env` (@/core/config/env)')
    if (/\/screens\//.test(file) && /<(input|textarea|select)\b/.test(text))
      warn(file, '<input>/<textarea>/<select> viết tay trong màn hình, dùng TextField / Select')
    if (/\/screens\//.test(file) && text.split('\n').length > 250) warn(file, 'màn hình quá 250 dòng, tách bớt ra components/')
  }

  // ── CSS ──
  if (name.endsWith('.css') && name !== 'tokens.css') {
    const clean = text.replace(/\/\*[\s\S]*?\*\//g, '')
    for (const m of clean.matchAll(/font-(size|weight):\s*([^;}]+)/g)) {
      const v = m[2].trim()
      if (!/^(var\(--app-|inherit)/.test(v)) err(file, `font-${m[1]}: ${v} phải dùng token --app-* trong tokens.css`)
    }
    if (/#[0-9a-fA-F]{3,8}\b/.test(clean)) err(file, 'mã hex phải chuyển thành biến --app-* trong tokens.css')
    for (const m of clean.matchAll(/border-radius:\s*([^;}]+)/g)) {
      if (/\d+(\.\d+)?px/.test(m[1])) err(file, `border-radius: ${m[1].trim()} phải dùng --app-radius-*`)
    }
    for (const m of clean.matchAll(/(?:^|[\s;{])((?:row-|column-)?gap)\s*:\s*([^;}]+)/g)) {
      if (/\d+(\.\d+)?px/.test(m[2])) err(file, `${m[1]}: ${m[2].trim()} phải dùng --app-space-*`)
    }
    if (file.startsWith('shared/ui/') && clean.trim() && !/@layer\s+ui\b/.test(clean)) err(file, 'CSS trong shared/ui phải bọc trong @layer ui { … }')
    if (/!important/.test(clean)) warn(file, '!important: dùng @layer ui / class thay vì ép')
  }
}

if (warnings.length) console.log(`Cảnh báo (${warnings.length}):\n  ${warnings.join('\n  ')}\n`)
if (errors.length) {
  console.error(`Lỗi (${errors.length}):\n  ${errors.join('\n  ')}`)
  process.exit(1)
}
console.log('Cấu trúc đúng quy tắc.')
