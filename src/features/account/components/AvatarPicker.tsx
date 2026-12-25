import Camera from 'lucide-solid/icons/camera'
import ImagePlus from 'lucide-solid/icons/image-plus'
import Undo from 'lucide-solid/icons/undo-2'
import { createSignal, Show } from 'solid-js'
import Avatar from '@/shared/ui/Avatar'
import BottomSheet from '@/shared/ui/BottomSheet'
import { t } from '@/core/i18n/i18n'
import '@/features/account/account.css'

/**
 * Ảnh đại diện và tên trên nền đầu trang. Bấm vào ảnh mở sheet: chọn ảnh mới, huỷ ảnh vừa chọn (chưa lưu) để về ảnh cũ,
 * định dạng và dung lượng được nhận.
 */
export default function AvatarPicker(p: { src: string; name: string; busy: boolean; picked: boolean; onPick: () => void; onUndo: () => void }) {
  const [open, setOpen] = createSignal(false)
  const run = (action: () => void) => {
    setOpen(false)
    action()
  }
  return (
    <div class="account-avatar-box">
      <button type="button" class="account-avatar-button" disabled={p.busy} aria-label={t('ACCOUNT_AVATAR_CHANGE_M')} onClick={() => setOpen(true)}>
        <Avatar src={p.src} size={92} />
        <span class="account-avatar-camera">
          <Camera size={16} aria-hidden="true" />
        </span>
      </button>
      <Show when={p.name}>
        <span class="account-avatar-name">{p.name}</span>
      </Show>

      <BottomSheet visible={open()} title={t('ACCOUNT_AVATAR_CHANGE_M')} fitContent grabber onClose={() => setOpen(false)}>
        <div class="account-avatar-sheet">
          <button type="button" class="account-avatar-option" onClick={() => run(p.onPick)}>
            <ImagePlus size={20} aria-hidden="true" />
            {t('ACCOUNT_AVATAR_PICK_M')}
          </button>
          <Show when={p.picked}>
            <button type="button" class="account-avatar-option is-danger" onClick={() => run(p.onUndo)}>
              <Undo size={20} aria-hidden="true" />
              {t('ACCOUNT_AVATAR_UNDO_M')}
            </button>
          </Show>
          <p class="account-avatar-rule">
            {t('ACCOUNT_AVATAR_FORMATS_M')}
            <br />
            {t('ACCOUNT_AVATAR_LIMIT_M')}
          </p>
        </div>
      </BottomSheet>
    </div>
  )
}
