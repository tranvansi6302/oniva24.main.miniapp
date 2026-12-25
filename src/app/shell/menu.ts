import { can } from 'oniva-kit/auth/permissions'
import type { MenuItem } from './menu-item'

/** Gom manifest của mọi feature (eager: manifest rất nhỏ, màn bên trong vẫn lazy). Khai báo menu: ./menu-item.ts */
const MANIFESTS = import.meta.glob<{ default: MenuItem }>('/src/features/*/manifest.ts', { eager: true })

const ALL: MenuItem[] = Object.values(MANIFESTS)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order)

/** Mọi menu người dùng hiện tại được thấy (reactive theo quyền). */
export const visibleMenus = () => ALL.filter((m) => !m.hidden && can(m.permission))
/** Tab ở thanh dưới. */
export const tabMenus = () => visibleMenus().filter((m) => m.tab)
/** Mục menu mở màn push (ô trang chủ), theo nhóm. */
export const linkMenus = (group?: string) => visibleMenus().filter((m) => m.open && (group === undefined || m.group === group))
