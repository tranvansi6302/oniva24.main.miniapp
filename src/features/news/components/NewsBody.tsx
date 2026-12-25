import { openExternal } from 'oniva-kit/native/native'
import HtmlContent from '@/shared/ui/HtmlContent'

/**
 * Kiểu chữ của nội dung bài (HtmlContent dựng trong Shadow DOM nên CSS của app không vào được;
 * biến --app-* thì kế thừa xuyên shadow nên vẫn dùng được token).
 */
const STYLE = `<style>
body{font-size:var(--app-fs-md);line-height:var(--app-lh-loose);color:var(--app-text)}
h2{margin:1.2em 0 .4em;font-size:var(--app-fs-2xl);font-weight:var(--app-fw-bold);color:var(--app-text-title)}
h3{margin:1em 0 .3em;font-size:var(--app-fs-base);font-weight:var(--app-fw-bold);color:var(--app-primary)}
p{margin:0 0 .8em}
ul,ol{margin:0 0 .8em;padding-left:1.4em}
img{border-radius:var(--app-radius-md)}
a{color:var(--app-primary)}
</style>`

/** Nội dung HTML của bài viết; bấm link thì mở trình duyệt, không rời mini app. */
export default function NewsBody(p: { html: string }) {
  return <HtmlContent html={STYLE + p.html} onLink={openExternal} />
}
