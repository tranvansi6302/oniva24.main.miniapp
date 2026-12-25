import Icon from '@/shared/ui/Icon'
import ListItem from '@/shared/ui/ListItem'
import type { RouteTo } from '@/shared/ui/route-link'
import '@/features/account/account.css'

/** Một dòng menu của tab Tài khoản: ô icon nền nhạt, chữ, giá trị phụ bên phải (nếu có), mũi tên. `to` mở màn, `onClick` làm việc khác (mở sheet…). */
export default function AccountMenuItem(p: { icon: string; label: string; value?: string; to?: RouteTo; onClick?: () => void }) {
  return (
    <ListItem
      leading={
        <span class="account-menu-icon">
          <Icon name={p.icon} size={20} color="currentColor" />
        </span>
      }
      label={p.label}
      value={p.value}
      to={p.to}
      onClick={p.onClick}
    />
  )
}
