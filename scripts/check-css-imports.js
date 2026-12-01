/**
 * Tìm class dùng trong .tsx mà file CSS định nghĩa nó không được nạp theo đồ thị import của chính file đó.
 * Những chỗ này chỉ đúng khi CSS đã "ăn theo" từ màn khác, mở thẳng màn là mất style.
 *   node scripts/check-css-imports.js
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../src', import.meta.url))
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
const files = walk(SRC)
const rel = (f) => relative(SRC, f).replaceAll('\\', '/')

const resolveSpec = (spec, from) => {
  const base = spec.startsWith('@/') ? join(SRC, spec.slice(2)) : spec.startsWith('.') ? resolve(dirname(from), spec) : null
  if (!base) return null
  for (const c of [base, `${base}.ts`, `${base}.tsx`]) if (existsSync(c) && /\.(tsx?|css)$/.test(c)) return c
  return null
}
// import tĩnh, bỏ import type và import() động
const staticImports = (f) => {
  const text = readFileSync(f, 'utf8')
  return [...text.matchAll(/^import\s+(?!type\b)(?:[^'"]*?from\s+)?['"]([^'"]+)['"]/gm)].map((m) => resolveSpec(m[1], f)).filter(Boolean)
}
const graph = new Map()
const closure = (f) => {
  const seen = new Set()
  const stack = [f]
  while (stack.length) {
    const c = stack.pop()
    if (seen.has(c)) continue
    seen.add(c)
    if (!/\.tsx?$/.test(c)) continue
    if (!graph.has(c)) graph.set(c, staticImports(c))
    stack.push(...graph.get(c))
  }
  return seen
}

const defined = new Map()
for (const f of files.filter((x) => x.endsWith('.css'))) {
  const t = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of t.matchAll(/\.([a-z][\w-]*)/g)) {
    if (/^(is-|tone-|homebooking-)/.test(m[1])) continue
    ;(defined.get(m[1]) ?? defined.set(m[1], new Set()).get(m[1])).add(f)
  }
}

// CSS luôn có sẵn từ lúc mở app
const ENTRY = join(SRC, 'main.tsx')
const always = closure(ENTRY)

// mỗi màn tải riêng (import động) là một điểm mở thẳng được: CSS của nó phải nằm trong đồ thị của chính nó
const entries = new Set([ENTRY])
for (const f of files.filter((x) => /\.tsx?$/.test(x))) {
  for (const m of readFileSync(f, 'utf8').matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    const r = resolveSpec(m[1], f)
    if (r && r.endsWith('.tsx')) entries.add(r)
  }
}
const classesOf = (f) => {
  const used = new Set()
  for (const m of readFileSync(f, 'utf8').matchAll(/class(?:List)?=(?:"([^"]+)"|\{`([^`]+)`\}|\{\{([^}]+)\}\})/g)) {
    if (m[3] != null) {
      for (const k of m[3].matchAll(/'([a-z][\w-]*)'\s*:/g)) used.add(k[1])
      continue
    }
    const s = m[1] ?? m[2] ?? ''
    for (const c of s.replace(/\$\{[^}]*\}/g, ' ').match(/[a-z][\w-]*/g) ?? []) used.add(c)
  }
  return used
}
const problems = new Map()
for (const e of entries) {
  const mine = closure(e)
  for (const f of mine) {
    if (!f.endsWith('.tsx')) continue
    for (const c of classesOf(f)) {
      const defs = defined.get(c)
      if (!defs || [...defs].some((d) => mine.has(d) || always.has(d))) continue
      const key = rel(e)
      ;(problems.get(key) ?? problems.set(key, new Map()).get(key)).set(c, [...defs].map(rel).join(','))
    }
  }
}
if (!problems.size) console.log('Không có màn nào phụ thuộc CSS ăn theo.')
for (const [f, m] of problems) {
  const by = new Map()
  for (const [c, d] of m) (by.get(d) ?? by.set(d, []).get(d)).push('.' + c)
  console.log(f)
  for (const [d, cs] of by) console.log(`  ${d}: ${cs.join(' ')}`)
}
process.exit(problems.size ? 1 : 0)
