import { splitProps, type JSX } from 'solid-js'
import './IconButton.css'

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** plain: không nền. fill: nền xám. outline: viền. */
  variant?: 'plain' | 'fill' | 'outline'
  tone?: 'default' | 'danger'
}

/** Nút chỉ có icon: tròn, cỡ --app-icon-button-size, vùng chạm 44px. */
export default function IconButton(p: Props) {
  const [own, rest] = splitProps(p, ['variant', 'tone', 'class'])
  return <button type="button" {...rest} class={`app-icon-button is-${own.variant ?? 'plain'} tone-${own.tone ?? 'default'} ${own.class ?? ''}`} />
}
