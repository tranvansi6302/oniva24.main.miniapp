import { splitProps, type ComponentProps } from 'solid-js'
import { SearchBar as HomeBookingSearchBar } from 'homebooking-design'
import './SearchBar.css'

/** Ô tìm kiếm có cỡ nhỏ cho thanh công cụ gọn. */
export default function SearchBar(p: ComponentProps<typeof HomeBookingSearchBar> & { size?: 'default' | 'small' }) {
  const [own, rest] = splitProps(p, ['size', 'class'])
  return <HomeBookingSearchBar {...rest} class={`${own.size === 'small' ? 'is-small' : ''} ${own.class ?? ''}`} />
}
