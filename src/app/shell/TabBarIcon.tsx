import Icon from '@/shared/ui/Icon'
import { hasConfigIcon } from '@/core/icons/config-icons'

/**
 * Icon của thanh tab dưới: id `DEMO_NAV_<TAB>_M` khi chưa chọn, `DEMO_NAV_<TAB>_ACTIVE_M` (tô đặc) khi đang chọn;
 * server chưa có bản đang chọn thì giữ bản thường.
 */
export default function TabBarIcon(p: { name: string; active: boolean; size?: number }) {
  const name = () => {
    const active = p.name.replace(/_M$/, '_ACTIVE_M')
    return p.active && active !== p.name && hasConfigIcon(active) ? active : p.name
  }
  return <Icon name={name()} size={p.size ?? 22} color="currentColor" />
}
