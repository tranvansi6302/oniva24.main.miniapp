import { Show, type JSX } from 'solid-js'
import './ProfileHero.css'

/** Đầu trang hồ sơ: dải nền nhạt, ảnh tròn viền trắng, tiêu đề và dòng phụ căn giữa. */
export default function ProfileHero(p: { title: string; sub?: string; children: JSX.Element }) {
  return (
    <header class="app-top-art ui-hero">
      <div class="ui-hero-cover" />
      <span class="ui-hero-media">{p.children}</span>
      <h1 class="ui-hero-title">{p.title}</h1>
      <Show when={p.sub}>
        <p class="ui-hero-sub">{p.sub}</p>
      </Show>
    </header>
  )
}
