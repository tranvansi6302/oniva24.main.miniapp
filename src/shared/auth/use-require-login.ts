import { toast, useStack } from 'oniva-design'
import { routes } from '@/app/routes'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { setAfterLogin } from '@/shared/auth/after-login'

/**
 * Đặt hàng, đăng bài, tương tác đều cần đăng nhập: khách thì mở màn đăng nhập và trả `false`.
 * `before`: đóng sheet đang mở trước khi chuyển màn. `resume`: làm tiếp việc đang dở sau khi đăng nhập xong.
 */
export function useRequireLogin() {
  const stack = useStack()
  return (before?: () => void, resume?: () => void) => {
    if (session()) return true
    before?.()
    setAfterLogin(resume)
    toast('warning', t('COMMON_LOGIN_REQUIRED_M'))
    stack.push(routes.login())
    return false
  }
}
