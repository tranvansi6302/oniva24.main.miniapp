import type { ComponentProps } from 'solid-js'
import { EmptyState as OnivaEmptyState } from 'oniva-design'
import { resolveIconName } from '@/core/icons/config-icons'

/** EmptyState của oniva-design (giữ nguyên prop); `icon` dạng `DEMO_…` chưa có trên server thì hiện icon mặc định. */
export default function EmptyState(p: ComponentProps<typeof OnivaEmptyState>) {
  return <OnivaEmptyState {...p} icon={p.icon ? resolveIconName(p.icon) : p.icon} />
}
