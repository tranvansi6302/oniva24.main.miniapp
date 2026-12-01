import { afterEach, describe, expect, it, vi } from 'vitest'
import * as host from 'homebooking-kit/native/host'
import { openRoleApp } from './mini-app'

afterEach(() => {
  delete (window as unknown as { ejsc?: unknown }).ejsc
  vi.restoreAllMocks()
})

describe('mở mini app qua host', () => {
  it('không có bridge thì dùng màn dự phòng trong trình duyệt', async () => {
    await expect(openRoleApp('customer')).resolves.toEqual({ kind: 'unavailable' })
  })

  it('SuperApp thiếu openDeeplink thì báo lỗi thay vì giả trang Thông tin của Student', async () => {
    vi.spyOn(host, 'isNative').mockReturnValue(true)
    await expect(openRoleApp('customer')).resolves.toEqual({ kind: 'failed', reason: 'SuperApp chưa có chức năng mở mini app' })
  })

  it('bridge trả void vẫn coi là đã gửi lệnh mở mini app', async () => {
    const openDeeplink = vi.fn(() => undefined)
    ;(window as unknown as { ejsc?: unknown }).ejsc = { openDeeplink }

    await expect(openRoleApp('partner')).resolves.toEqual({ kind: 'opened' })
    expect(openDeeplink).toHaveBeenCalledWith(expect.objectContaining({ url: 'homebooking://mini-app/open?id=homebooking.partner&replace=true' }))
  })

  it('trả lỗi khi host báo không mở được app', async () => {
    ;(window as unknown as { ejsc?: unknown }).ejsc = { openDeeplink: () => Promise.resolve({ success: false, error: 'not found' }) }
    await expect(openRoleApp('customer')).resolves.toEqual({ kind: 'failed', reason: 'not found' })
  })

  it('đọc lỗi object do host từ chối thay vì hiện [object Object]', async () => {
    ;(window as unknown as { ejsc?: unknown }).ejsc = {
      openDeeplink: () => Promise.reject({ code: 'MINI_APP_NOT_FOUND', message: 'Không tìm thấy homebooking.customer' }),
    }
    await expect(openRoleApp('customer')).resolves.toEqual({ kind: 'failed', reason: 'Không tìm thấy homebooking.customer (MINI_APP_NOT_FOUND)' })
  })
})
