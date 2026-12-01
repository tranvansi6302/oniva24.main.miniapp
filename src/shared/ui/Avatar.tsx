import Icon from './Icon'
import Img from './Img'
import './Avatar.css'

/** Ảnh đại diện tròn; chưa có ảnh / ảnh lỗi → chữ cái đầu của tên, không có tên → icon (`icon`, mặc định của hồ sơ). `solid`: nền màu chính, chữ trắng. */
export default function Avatar(p: { src?: string | null; name?: string; size: number; solid?: boolean; class?: string; icon?: string }) {
  const initial = () => p.name?.trim().split(/\s+/).pop()?.[0]?.toUpperCase()
  return (
    <span
      class={`ui-avatar ${p.solid ? 'is-solid' : ''} ${p.class ?? ''}`}
      style={{ width: `${p.size}px`, height: `${p.size}px`, 'font-size': `${Math.round(p.size * 0.4)}px` }}
    >
      <Img src={p.src} fallback={initial() ?? <PersonIcon size={Math.round(p.size * 0.55)} icon={p.icon ?? 'DEMO_PROFILE_AVATAR_M'} />} />
    </span>
  )
}

/** Hình người mặc định: icon `user-fill` của bộ icon chung. */
const PersonIcon = (p: { size: number; icon: string }) => <Icon name={p.icon} size={p.size} color="currentColor" />
