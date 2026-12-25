import { splitProps, type ComponentProps } from 'solid-js'
import { SearchBar as OnivaSearchBar } from 'oniva-design'
import './SearchBar.css'

/** Ô tìm kiếm có cỡ nhỏ cho thanh công cụ gọn. */
export default function SearchBar(p: ComponentProps<typeof OnivaSearchBar> & { size?: 'default' | 'small' }) {
  const [own, rest] = splitProps(p, ['size', 'class'])
  // class rỗng làm oniva-design lỗi (classList với khoá rỗng): không có lớp nào thì không truyền
  const cls = () => [own.size === 'small' ? 'is-small' : '', own.class ?? ''].filter(Boolean).join(' ') || undefined
  return <OnivaSearchBar {...rest} class={cls()} />
}
