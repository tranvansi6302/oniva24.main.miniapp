import { createEffect } from 'solid-js'

/** `body`/`html` trong CSS của nội dung không có trong shadow → map sang gốc nội dung. */
const scope = (css: string) => css.replace(/(^|[,}\s])html(?=[\s,{>#.:[])/g, '$1:host').replace(/(^|[,}\s])body(?=[\s,{>#.:[])/g, '$1.html-root')

const BASE = `:host{display:block;min-width:0;max-width:100%}
.html-root{min-width:0;max-width:100%;overflow-wrap:anywhere;box-sizing:border-box;font-family:var(--homebooking-font-sans)}
.html-root *,.html-root *::before,.html-root *::after{box-sizing:border-box}
.html-root img,.html-root video,.html-root iframe{max-width:100%;height:auto}
.html-root table{max-width:100%}`

/**
 * Nội dung HTML từ Helpdesk, dựng trong Shadow DOM: giữ nguyên CSS đi kèm nội dung và không lọt ra
 * ngoài màn. Bỏ script, thuộc tính sự kiện và stylesheet ngoài (font web tải riêng làm chậm máy yếu).
 * `onLink`: bấm link trong nội dung (đã chặn chuyển trang), vd. mở PDF trong app hoặc mở trình duyệt.
 */
export default function HtmlContent(p: { html: string; class?: string; onLink?: (href: string) => void }) {
  let host!: HTMLDivElement
  createEffect(() => {
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
    const doc = new DOMParser().parseFromString(p.html, 'text/html')
    doc.querySelectorAll('script, link, base, meta, object, embed').forEach((n) => n.remove())
    doc.querySelectorAll('*').forEach((n) => {
      for (const a of [...n.attributes]) if (/^on/i.test(a.name)) n.removeAttribute(a.name)
    })
    const styles = [...doc.querySelectorAll('style')].map((s) => {
      s.remove()
      return scope(s.textContent ?? '')
    })
    const base = document.createElement('style')
    base.textContent = [BASE, ...styles].join('\n')
    const root = document.createElement('div')
    root.className = 'html-root'
    root.innerHTML = doc.body.innerHTML
    // bấm link trong nội dung: không để WebView tự chuyển trang (rời mini app), giao cho màn xử lý
    root.addEventListener('click', (e) => {
      const a = (e.target as Element).closest?.('a[href]')
      const href = a?.getAttribute('href')
      if (!href || href.startsWith('#')) return
      e.preventDefault()
      p.onLink?.(new URL(href, location.href).href)
    })
    shadow.replaceChildren(base, root)
  })
  return <div ref={host} class={p.class} />
}
