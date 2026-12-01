/**
 * Sinh khung code đúng quy tắc CLAUDE.md.
 *
 *   pnpm gen feature <tên-feature>                 features/<tên>/ đủ api.ts, types.ts, mock.ts, manifest.ts, css, 1 màn danh sách
 *   pnpm gen screen <tên-feature> <TênScreen>      features/<tên>/screens/<TênScreen>.tsx (+ in đoạn khai báo route)
 *   pnpm gen component <tên-feature|ui> <Tên>      features/<tên>/components/<Tên>.tsx hoặc shared/ui/<Tên>.tsx + .css
 *
 * Không ghi đè file đã có. Sinh xong nhớ: khai báo route trong src/app/routes.tsx, thêm key i18n vào vi.json + en.json.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC = join(ROOT, 'src')
const [kind, a, b] = process.argv.slice(2)

const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
const PASCAL = /^[A-Z][A-Za-z0-9]*$/
const pascal = (k) => k.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())
const camel = (k) => pascal(k).replace(/^./, (c) => c.toLowerCase())
const die = (msg) => {
  console.error(`✗ ${msg}\n\n${readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0]}*/`)
  process.exit(1)
}
const created = []
const write = (path, content) => {
  if (existsSync(path)) return console.log(`• bỏ qua (đã có): ${relative(ROOT, path)}`)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content.replace(/^\n/, ''))
  created.push(relative(ROOT, path).replaceAll('\\', '/'))
}

/** Thêm key vào cả 2 file ngôn ngữ (không ghi đè key đã có). */
const addI18n = (entries) => {
  for (const [lang, idx] of [
    ['vi', 0],
    ['en', 1],
  ]) {
    const file = join(SRC, 'core/i18n/locales', `${lang}.json`)
    const dict = JSON.parse(readFileSync(file, 'utf8'))
    let changed = false
    for (const [k, v] of Object.entries(entries)) {
      if (k in dict) continue
      dict[k] = v[idx]
      changed = true
    }
    if (changed) writeFileSync(file, JSON.stringify(dict, null, 2) + '\n')
  }
}

const screenTemplate = (feature, name) => `
import { createResource, Match, Switch } from 'solid-js'
import { afterTransition } from 'homebooking-design'
import Button from '@/shared/ui/Button'
import EmptyState from '@/shared/ui/EmptyState'
import TextSkeleton from '@/shared/ui/TextSkeleton'
import { errorMessage } from 'homebooking-kit/http/http-error'
import { t } from '@/core/i18n/i18n'
import '@/shared/styles/screen.css'
import '@/features/${feature}/${feature}.css'

/** TODO: mô tả màn ${name}. */
export default function ${name}() {
  // TODO: thay bằng hàm trong @/features/${feature}/api
  const [data, { refetch }] = createResource(() => afterTransition(Promise.resolve({ title: '${name}' })))

  return (
    <Switch fallback={<TextSkeleton />}>
      <Match when={data.error}>
        <div class="screen-state">
          <EmptyState
            icon="alert-triangle"
            title={t('common.error')}
            description={errorMessage(data.error)}
            action={
              <Button size="medium" variant="tinted" onClick={() => void refetch()}>
                {t('common.retry')}
              </Button>
            }
          />
        </div>
      </Match>
      <Match when={data.latest}>
        {(d) => (
          <div class="screen">
            <h1 class="${feature}-title">{d().title}</h1>
          </div>
        )}
      </Match>
    </Switch>
  )
}
`

if (kind === 'feature') {
  if (!a || !KEBAB.test(a)) die('tên feature phải kebab-case, vd. pnpm gen feature timetable')
  const dir = join(SRC, 'features', a)
  const P = pascal(a)
  const c = camel(a)
  write(
    join(dir, 'types.ts'),
    `
/** DTO: đúng dạng backend trả. Model: dạng UI dùng. Map ở api.ts. */
export type ${P}Dto = {
  id: string | number
  name: string
  createdAt?: string | null
}

export type ${P} = {
  id: string
  name: string
  createdAt?: string
}
`,
  )
  write(
    join(dir, 'api.ts'),
    `
import { api } from '@/core/http/api'
import { toPaged, type PageParams, type Paged, type RawPaged } from 'homebooking-kit/http/types'
import type { ${P}, ${P}Dto } from '@/features/${a}/types'

export const ${a.replace(/-/g, '_').toUpperCase()}_PAGE_SIZE = 20

export const to${P} = (d: ${P}Dto): ${P} => ({
  id: String(d.id),
  name: d.name?.trim() ?? '',
  createdAt: d.createdAt ?? undefined,
})

/** GET /${a}?page=&pageSize= */
export const list${P} = async (params: PageParams, signal?: AbortSignal): Promise<Paged<${P}>> =>
  toPaged(await api.get<RawPaged<${P}Dto>>('/${a}', { query: params, signal }), params, to${P})

/** GET /${a}/:id */
export const get${P} = async (id: string, signal?: AbortSignal): Promise<${P}> => to${P}(await api.get<${P}Dto>(\`/${a}/\${encodeURIComponent(id)}\`, { signal }))
`,
  )
  write(
    join(dir, 'api.test.ts'),
    `
import { describe, expect, it } from 'vitest'
import { to${P} } from '@/features/${a}/api'

describe('to${P}', () => {
  it('chuẩn hoá DTO thành model', () => {
    expect(to${P}({ id: 1, name: ' A ' })).toEqual({ id: '1', name: 'A', createdAt: undefined })
  })
})
`,
  )
  write(
    join(dir, 'mock.ts'),
    `
import { defineMocks, mockError } from 'homebooking-kit/http/mock'
import type { ${P}Dto } from '@/features/${a}/types'

const ITEMS: ${P}Dto[] = Array.from({ length: 35 }, (_, i) => ({ id: i + 1, name: \`${P} \${i + 1}\`, createdAt: new Date(Date.now() - i * 86400_000).toISOString() }))

export default defineMocks((m) => {
  m.get('/${a}', ({ query }) => {
    const page = Number(query.get('page') ?? 1)
    const pageSize = Number(query.get('pageSize') ?? 20)
    return { items: ITEMS.slice((page - 1) * pageSize, page * pageSize), total: ITEMS.length }
  })
  m.get('/${a}/:id', ({ params }) => ITEMS.find((x) => String(x.id) === params.id) ?? mockError(404, 'Không tìm thấy'))
})
`,
  )
  write(
    join(dir, `${a}.css`),
    `
/* Class theo dạng .${a}-<khối>-<phần>; chỉ dùng token --app-* */
.${a}-title {
  font-size: var(--app-title-page-fs);
  font-weight: var(--app-title-page-fw);
  color: var(--app-text-title);
}

.${a}-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--app-space-2xs);
  width: 100%;
  height: 100%;
  padding: var(--app-space-lg) var(--app-gutter);
  border: 0;
  border-bottom: 1px solid var(--app-border);
  background: var(--app-surface);
  text-align: left;
  font: inherit;
  color: var(--app-text-title);
}
.${a}-item:active {
  background: var(--app-fill);
}
.${a}-item-sub {
  font-size: var(--app-fs-sm);
  color: var(--app-text-sub);
}
`,
  )
  write(
    join(dir, 'screens', `${P}ListScreen.tsx`),
    `
import { onMount, Show } from 'solid-js'
import Button from '@/shared/ui/Button'
import EmptyState from '@/shared/ui/EmptyState'
import InfiniteList from '@/shared/ui/InfiniteList'
import SkeletonList from '@/shared/ui/SkeletonList'
import { createPaged } from 'homebooking-kit/utils/paged'
import { formatDate } from 'homebooking-kit/utils/date'
import { errorMessage } from 'homebooking-kit/http/http-error'
import { t } from '@/core/i18n/i18n'
import { ${a.replace(/-/g, '_').toUpperCase()}_PAGE_SIZE, list${P} } from '@/features/${a}/api'
import '@/shared/styles/screen.css'
import '@/features/${a}/${a}.css'

const ROW_HEIGHT = 64

/** Danh sách ${a}: tải dần, đủ trạng thái tải / lỗi / trống. */
export default function ${P}ListScreen() {
  const list = createPaged((page, pageSize) => list${P}({ page, pageSize }), ${a.replace(/-/g, '_').toUpperCase()}_PAGE_SIZE)
  onMount(() => void list.start())

  return (
    <Show when={!list.firstLoad()} fallback={<SkeletonList rows={8} />}>
      <Show
        when={list.items().length > 0}
        fallback={
          <div class="screen-state">
            <Show when={list.error()} fallback={<EmptyState icon="inbox" title={t('${c}.empty')} />}>
              <EmptyState
                icon="alert-triangle"
                title={t('common.error')}
                description={errorMessage(list.error())}
                action={
                  <Button size="medium" variant="tinted" onClick={() => void list.reset()}>
                    {t('common.retry')}
                  </Button>
                }
              />
            </Show>
          </div>
        }
      >
        <InfiniteList
          items={list.items()}
          rowHeight={ROW_HEIGHT}
          hasMore={list.hasMore()}
          loading={list.loading()}
          error={list.error() ? errorMessage(list.error()) : undefined}
          endText={t('common.end')}
          onLoadMore={() => void list.more()}
        >
          {(item) => (
            <button type="button" class="${a}-item">
              <span>{item.name}</span>
              <span class="${a}-item-sub">{formatDate(item.createdAt)}</span>
            </button>
          )}
        </InfiniteList>
      </Show>
    </Show>
  )
}
`,
  )
  write(
    join(dir, 'manifest.ts'),
    `
import { routes } from '@/app/routes'
import { defineMenu } from '@/app/shell/menu-item'

/** Menu "${P}": tự hiện ở trang chủ / thanh tab theo khai báo này (xem src/app/shell/menu-item.ts). */
export default defineMenu({
  id: '${a}',
  titleKey: '${c}.title',
  icon: 'grid', // TODO: chọn icon trong homebooking-design (src/icons)
  order: 100,
  // permission: '${a}.view',
  open: () => routes.${c}List(),
})
`,
  )
  addI18n({ [`${c}.title`]: [P, P], [`${c}.empty`]: ['Chưa có dữ liệu', 'No data yet'] })
  console.log(`
Khai báo route trong src/app/routes.tsx (manifest.ts đã tạo sẵn và gọi routes.${c}List()):
  const ${P}ListScreen = screen(() => import('@/features/${a}/screens/${P}ListScreen'))
  routes:    ${c}List: (): Route => page('${a}', t('${c}.title'), ${P}ListScreen, () => <${P}ListScreen />),
  RESOLVERS: '${a}': () => routes.${c}List(),
Rồi sửa types.ts / api.ts cho đúng API thật, mock.ts cho đúng dữ liệu mẫu, tiêu đề '${c}.title' trong vi.json / en.json,
icon / order / permission trong manifest.ts.`)
} else if (kind === 'screen') {
  if (!a || !KEBAB.test(a)) die('thiếu tên feature (kebab-case)')
  if (!b || !PASCAL.test(b) || !/(Screen|Sheet|Dialog)$/.test(b)) die('tên màn PascalCase, hậu tố Screen / Sheet / Dialog, vd. TimetableDetailScreen')
  if (!existsSync(join(SRC, 'features', a))) die(`chưa có features/${a} (chạy pnpm gen feature ${a} trước)`)
  write(join(SRC, 'features', a, 'screens', `${b}.tsx`), screenTemplate(a, b))
  const key = b.replace(/(Screen|Sheet|Dialog)$/, '').replace(/[A-Z]/g, (ch, i) => (i ? '-' : '') + ch.toLowerCase())
  console.log(`
Khai báo route trong src/app/routes.tsx:
  const ${b} = screen(() => import('@/features/${a}/screens/${b}'))
  routes:    ${camel(key)}: (id: string): Route => page('${key}', t('${camel(a)}.title'), ${b}, () => <${b} />, { params: { id } }),
  RESOLVERS: '${key}': (p) => (p.id ? routes.${camel(key)}(p.id) : undefined),`)
} else if (kind === 'component') {
  if (!a || !b || !PASCAL.test(b)) die('vd. pnpm gen component timetable LessonCard  |  pnpm gen component ui RatingBar')
  if (a === 'ui') {
    const cls = `ui-${b.replace(/[A-Z]/g, (ch, i) => (i ? '-' : '') + ch.toLowerCase())}`
    write(
      join(SRC, 'shared/ui', `${b}.tsx`),
      `
import { splitProps, type JSX } from 'solid-js'
import './${b}.css'

type Props = JSX.HTMLAttributes<HTMLDivElement> & {
  /** TODO: prop đổi kiểu (kind / tone / size) thay vì để feature viết CSS đè. */
  kind?: 'default'
}

/** TODO: mô tả ${b}. \`class\` từ ngoài chỉ để căn vị trí. */
export default function ${b}(p: Props) {
  const [own, rest] = splitProps(p, ['kind', 'class'])
  return <div {...rest} class={\`${cls} is-\${own.kind ?? 'default'} \${own.class ?? ''}\`} />
}
`,
    )
    write(
      join(SRC, 'shared/ui', `${b}.css`),
      `
/* Format của ${b}: chỉ dùng token trong tokens.css */
@layer ui {
  .${cls} {
    display: flex;
    gap: var(--app-space-sm);
  }
}
`,
    )
  } else {
    if (!KEBAB.test(a) || !existsSync(join(SRC, 'features', a))) die(`chưa có features/${a}`)
    write(
      join(SRC, 'features', a, 'components', `${b}.tsx`),
      `
import '@/features/${a}/${a}.css'

/** TODO: mô tả ${b}. Ghép từ @/shared/ui, không import component giao diện trực tiếp từ homebooking-design. */
export default function ${b}(p: { title: string }) {
  return <div class="${a}-${b.replace(/[A-Z]/g, (ch, i) => (i ? '-' : '') + ch.toLowerCase())}">{p.title}</div>
}
`,
    )
  }
} else die('lệnh không hợp lệ')

if (created.length) console.log(`\n✓ Đã tạo:\n  ${created.join('\n  ')}`)
