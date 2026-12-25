import Bookmark from 'lucide-solid/icons/bookmark'
import EyeOff from 'lucide-solid/icons/eye-off'
import { createSignal } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import { setHidden, toggleSave, type Post } from '@/shared/market/posts'
import Alert from '@/shared/ui/Alert'
import BottomSheet from '@/shared/ui/BottomSheet'
import './PostCard.css'

/** Việc đang chờ xác nhận. */
type Ask = { title: string; message: string; danger?: boolean; run: () => void }

/** Sheet ba chấm của bài: chỉ còn lưu và ẩn (người dùng không đăng bài nên không chặn / xoá). Việc nào cũng hỏi lại. */
export default function PostMenuSheet(p: { post: Post; visible: boolean; onClose: () => void }) {
  const requireLogin = useRequireLogin()
  const [ask, setAsk] = createSignal<Ask>()
  const [open, setOpen] = createSignal(false)
  const pick = (next: Ask) => {
    p.onClose()
    if (!requireLogin(undefined, () => pick(next))) return
    setAsk(next)
    setOpen(true)
  }
  return (
    <>
      <BottomSheet visible={p.visible} fitContent grabber onClose={p.onClose}>
        <button
          type="button"
          class="ui-post-option"
          onClick={() =>
            pick({
              title: t(p.post.saved ? 'COMMUNITY_UNSAVE_ASK_M' : 'COMMUNITY_SAVE_ASK_M'),
              message: t(p.post.saved ? 'COMMUNITY_UNSAVE_NOTE_M' : 'COMMUNITY_SAVE_NOTE_M'),
              // giữ trạng thái lúc bấm: đăng nhập xong mà tài khoản đã lưu sẵn thì không đảo ngược
              run: (
                (was) => () =>
                  void (p.post.saved === was && toggleSave(p.post.id))
              )(p.post.saved),
            })
          }
        >
          <Bookmark size={20} fill={p.post.saved ? 'currentColor' : 'none'} />
          {p.post.saved ? t('COMMUNITY_UNSAVE_POST_M') : t('COMMUNITY_SAVE_POST_M')}
        </button>
        <button
          type="button"
          class="ui-post-option"
          onClick={() => pick({ title: t('COMMUNITY_HIDE_ASK_M'), message: t('COMMUNITY_HIDE_NOTE_M'), run: () => setHidden(p.post.id, true) })}
        >
          <EyeOff size={20} />
          {t('COMMUNITY_HIDE_M')}
        </button>
      </BottomSheet>
      <Alert
        visible={open()}
        title={ask()?.title ?? ''}
        message={ask()?.message}
        actions={[
          { text: t('COMMON_CANCEL_M'), style: 'cancel' },
          { text: t('COMMON_CONFIRM_M'), style: ask()?.danger ? 'destructive' : undefined },
        ]}
        onAction={(index) => {
          const job = ask()?.run
          if (index === 1 && job) void withOverlayLoading(job)
          setOpen(false)
        }}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
