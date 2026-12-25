import { Match, Switch } from 'solid-js'

/**
 * Cờ quốc gia vẽ bằng SVG (emoji cờ không hiện trên Windows, ảnh ngoài thì phụ thuộc mạng). Bản rút gọn, đủ nhận ra ở cỡ nhỏ.
 * `code` là mã ISO alpha-2 trong shared/phone/countries.ts; mã lạ thì hiện ô xám.
 *   <CountryFlag code="VN" />
 */
export default function CountryFlag(p: { code: string; width?: number; class?: string }) {
  const w = () => p.width ?? 18
  return (
    <svg
      class={p.class}
      width={w()}
      height={(w() * 2) / 3}
      viewBox="0 0 30 20"
      aria-hidden="true"
      style={{ 'border-radius': '3px', 'box-shadow': '0 0 0 0.5px var(--app-border)', 'flex-shrink': 0 }}
    >
      <Switch fallback={<rect width="30" height="20" fill="#d3d8e0" />}>
        <Match when={p.code === 'VN'}>
          <rect width="30" height="20" fill="#da251d" />
          <polygon fill="#ffff00" points="15,4.5 16.8,8.9 21.5,9.2 17.9,12.2 19.1,16.8 15,14.2 10.9,16.8 12.1,12.2 8.5,9.2 13.2,8.9" />
        </Match>
        <Match when={p.code === 'LA'}>
          <rect width="30" height="20" fill="#ce1126" />
          <rect y="5" width="30" height="10" fill="#002868" />
          <circle cx="15" cy="10" r="4" fill="#fff" />
        </Match>
        <Match when={p.code === 'KH'}>
          <rect width="30" height="20" fill="#032ea1" />
          <rect y="5" width="30" height="10" fill="#e00025" />
          <rect x="11.5" y="7.5" width="7" height="5" fill="#fff" />
        </Match>
        <Match when={p.code === 'TH'}>
          <rect width="30" height="20" fill="#a51931" />
          <rect y="3.3" width="30" height="13.4" fill="#f4f5f8" />
          <rect y="6.7" width="30" height="6.6" fill="#2d2a4a" />
        </Match>
        <Match when={p.code === 'SG'}>
          <rect width="30" height="20" fill="#fff" />
          <rect width="30" height="10" fill="#ef3340" />
          <circle cx="7" cy="5" r="3.6" fill="#fff" />
          <circle cx="8.6" cy="5" r="3.2" fill="#ef3340" />
          <circle cx="11" cy="3" r="0.6" fill="#fff" />
          <circle cx="13" cy="5" r="0.6" fill="#fff" />
          <circle cx="12.2" cy="7.2" r="0.6" fill="#fff" />
          <circle cx="9.6" cy="7.4" r="0.6" fill="#fff" />
        </Match>
        <Match when={p.code === 'US'}>
          <rect width="30" height="20" fill="#fff" />
          <path fill="#b22234" d="M0 0h30v1.54H0zM0 3.08h30v1.54H0zM0 6.16h30V7.7H0zM0 9.24h30v1.54H0zM0 12.32h30v1.54H0zM0 15.4h30v1.54H0zM0 18.46h30V20H0z" />
          <rect width="12" height="10.8" fill="#3c3b6e" />
        </Match>
        <Match when={p.code === 'JP'}>
          <rect width="30" height="20" fill="#fff" />
          <circle cx="15" cy="10" r="6" fill="#bc002d" />
        </Match>
        <Match when={p.code === 'KR'}>
          <rect width="30" height="20" fill="#fff" />
          <path fill="#cd2e3a" d="M10 10a5 5 0 0 1 10 0z" />
          <path fill="#0047a0" d="M10 10a5 5 0 0 0 10 0z" />
        </Match>
      </Switch>
    </svg>
  )
}
