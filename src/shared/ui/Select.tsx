import { splitProps, type ComponentProps } from 'solid-js'
import { Select as HomeBookingSelect } from 'homebooking-design'
import './field.css'

export default function Select(p: ComponentProps<typeof HomeBookingSelect>) {
  const [own, rest] = splitProps(p, ['class'])
  return <HomeBookingSelect {...rest} class={`app-field ${own.class ?? ''}`} />
}
