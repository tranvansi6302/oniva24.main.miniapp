import Bookmark from 'lucide-solid/icons/bookmark'
import ClipboardList from 'lucide-solid/icons/clipboard-list'
import Trash from 'lucide-solid/icons/trash'
import User from 'lucide-solid/icons/user'
import { createSignal, For } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { toast, useStack } from 'oniva-design'
import { errorMessage } from 'oniva-kit/http/http-error'
import Button from '@/shared/ui/Button'
import { clearSession, session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { clearLocalBookings } from '@/shared/bookings/local-bookings'
import { deleteAccount } from '@/features/account/api'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

const POINTS = [
  { icon: User, key: 'ACCOUNT_REMOVE_POINT_PROFILE_M' },
  { icon: ClipboardList, key: 'ACCOUNT_REMOVE_POINT_ORDERS_M' },
  { icon: Bookmark, key: 'ACCOUNT_REMOVE_POINT_SAVED_M' },
]

/** Bước cuối trước khi xoá tài khoản: nói rõ sẽ mất gì, bấm "Tôi đồng ý" mới xoá thật. */
export default function DeleteAccountScreen() {
  const stack = useStack()
  const [busy, setBusy] = createSignal(false)

  const remove = async () => {
    const userId = session()?.user?.id
    if (!userId) return toast('error', t('ACCOUNT_MISSING_USER_M'))
    if (busy()) return
    setBusy(true)
    try {
      await withOverlayLoading(async () => {
        await deleteAccount(userId)
        await clearLocalBookings()
        await clearSession()
      })
      toast('success', t('ACCOUNT_REMOVED_M'))
      stack.popToRoot()
    } catch (e) {
      toast('error', errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div class="account-remove">
      <div class="account-remove-body">
        <span class="account-remove-art">
          <Trash size={40} stroke-width={1.6} aria-hidden="true" />
        </span>
        <h1 class="account-remove-title">{t('ACCOUNT_REMOVE_ACCOUNT_M')}</h1>
        <p class="account-remove-sub">{t('ACCOUNT_REMOVE_PAGE_SUB_M')}</p>
        <ul class="account-remove-points">
          <For each={POINTS}>
            {(point) => (
              <li>
                <Dynamic component={point.icon} size={20} aria-hidden="true" />
                <span>{t(point.key)}</span>
              </li>
            )}
          </For>
        </ul>
        <p class="account-remove-warn">{t('ACCOUNT_REMOVE_NOTE_M')}</p>
      </div>
      <div class="account-remove-actions">
        <Button size="large" block tone="danger" disabled={busy()} onClick={() => void remove()}>
          {t('ACCOUNT_REMOVE_AGREE_M')}
        </Button>
        <Button size="large" block variant="gray" onClick={() => stack.pop()}>
          {t('COMMON_CANCEL_M')}
        </Button>
      </div>
    </div>
  )
}
