import type { ComponentProps } from 'solid-js'
import { EmptyState as HomeBookingEmptyState } from 'homebooking-design'
import { resolveIconName } from '@/core/icons/config-icons'

/** EmptyState của homebooking-design (giữ nguyên prop); `icon` dạng `DEMO_…` chưa có trên server thì hiện icon mặc định. */
export default function EmptyState(p: ComponentProps<typeof HomeBookingEmptyState>) {
  return <HomeBookingEmptyState {...p} icon={p.icon ? resolveIconName(p.icon) : p.icon} />
}
