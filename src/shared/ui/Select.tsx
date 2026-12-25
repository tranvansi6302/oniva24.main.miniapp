import { splitProps, type ComponentProps } from 'solid-js'
import { Select as OnivaSelect } from 'oniva-design'
import './field.css'

export default function Select(p: ComponentProps<typeof OnivaSelect> & { floating?: boolean }) {
  const [own, rest] = splitProps(p, ['class', 'floating'])
  return <OnivaSelect {...rest} class={`app-field ${own.floating ? 'is-floating' : ''} ${own.floating && p.value ? 'has-value' : ''} ${own.class ?? ''}`} />
}
