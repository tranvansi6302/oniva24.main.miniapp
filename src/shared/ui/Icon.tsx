import { Show, type ComponentProps } from 'solid-js'
import { Icon as HomeBookingIcon } from 'homebooking-design'
import { iconKey, resolveIconName } from '@/core/icons/config-icons'

/**
 * Icon của app (bọc Icon của homebooking-design, giữ nguyên prop). Tên dạng `DEMO_<MÀN>_<MÔ_TẢ>_M` là icon server cấu hình
 * (core/icons/config-icons.ts): chưa có trên server thì hiện `DEMO_DEFAULT_NO_ICON`, server đổi nội dung icon thì vẽ lại ngay.
 * Tên khác (vd. `chevron-right`) là icon có sẵn của homebooking-design.
 */
export default function Icon(p: ComponentProps<typeof HomeBookingIcon>) {
  return (
    <Show when={iconKey(p.name)} keyed>
      {(_key) => <HomeBookingIcon {...p} name={resolveIconName(p.name)} />}
    </Show>
  )
}
