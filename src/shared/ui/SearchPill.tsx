import { useStack } from 'oniva-design'
import Icon from '@/shared/ui/Icon'
import { routes } from '@/app/routes'
import './SearchPill.css'

/** Ô tìm kiếm bo tròn (chỉ để bấm): mở màn Tìm kiếm. */
export default function SearchPill(p: { placeholder: string }) {
  const search = useStack().link(() => routes.search())
  return (
    <button type="button" class="ui-search-pill" onPointerDown={search.onPressStart} onClick={search.onClick}>
      <Icon name="search" size={16} color="currentColor" />
      <span class="ui-search-pill-text">{p.placeholder}</span>
    </button>
  )
}
