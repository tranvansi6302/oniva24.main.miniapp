import { createEffect, on } from 'solid-js'
import { useStack } from 'oniva-design'
import { isLoggedIn } from '@/core/auth/session'

/** Mất phiên (đăng xuất, hết hạn): đóng mọi màn đang mở, App đổi gốc về màn đăng nhập. */
export default function SessionWatcher() {
  const stack = useStack()
  createEffect(
    on(
      isLoggedIn,
      (loggedIn) => {
        if (!loggedIn) stack.reset([])
      },
      { defer: true },
    ),
  )
  return null
}
