import { splitProps, type JSX } from 'solid-js'
import './Card.css'

type Props = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Card nhỏ, ô con trong card: nền xám, bo và đệm nhỏ hơn. */
  sub?: boolean
}

export default function Card(p: Props) {
  const [own, rest] = splitProps(p, ['sub', 'class'])
  return <div {...rest} class={`${own.sub ? 'app-subcard' : 'app-card'} ${own.class ?? ''}`} />
}
