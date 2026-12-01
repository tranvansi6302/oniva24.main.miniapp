import { splitProps, type JSX } from 'solid-js'
import './Chip.css'

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }

/** Chip lọc: chưa chọn nền xám, đang chọn nền màu chính nhạt. */
export default function Chip(p: Props) {
  const [own, rest] = splitProps(p, ['on', 'class'])
  return <button type="button" {...rest} class={`app-chip ${own.on ? 'is-on' : ''} ${own.class ?? ''}`} />
}
