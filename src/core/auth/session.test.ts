import { afterEach, describe, expect, it, vi } from 'vitest'
import * as host from 'oniva-kit/native/host'
import { clearSession, initSession, saveSession, session, sessionFor, sessionRole } from './session'

afterEach(async () => {
  delete (window as Window & { atcorp?: unknown }).atcorp
  vi.restoreAllMocks()
  delete (window as Window & { flutter_inappwebview?: unknown }).flutter_inappwebview
  await clearSession()
  localStorage.clear()
  sessionStorage.clear()
})

describe('một phiên đăng nhập trên máy', () => {
  it('đăng nhập vai trò mới thay hẳn phiên cũ', async () => {
    await saveSession({ accessToken: 'student-token' }, 'customer')
    await saveSession({ accessToken: 'lecturer-token' }, 'partner')

    expect(sessionRole()).toBe('partner')
    expect(session()?.accessToken).toBe('lecturer-token')
    expect(sessionFor('customer')).toBeNull()
  })

  it('mini app khác đọc được phiên và vai trò vừa lưu', async () => {
    await saveSession({ accessToken: 'lecturer-token' }, 'partner')
    await expect(initSession()).resolves.toMatchObject({ role: 'partner', session: { accessToken: 'lecturer-token' } })
  })

  it('đăng xuất xoá sạch phiên, kể cả key của bản cũ', async () => {
    localStorage.setItem('oniva_session_customer', JSON.stringify({ accessToken: 'old' }))
    await saveSession({ accessToken: 'student-token' }, 'customer')
    await clearSession()

    expect(session()).toBeNull()
    expect(sessionRole()).toBeNull()
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    await expect(initSession()).resolves.toBeNull()
  })

  it('ngoài SuperApp: phiên lưu ở localStorage, mở lại app vẫn đọc được', async () => {
    await saveSession({ accessToken: 'student-token' }, 'customer')
    sessionStorage.clear()
    expect(JSON.parse(localStorage.getItem('oniva_session')!)).toMatchObject({ role: 'customer' })
    await expect(initSession()).resolves.toMatchObject({ session: { accessToken: 'student-token' } })
  })

  it('đọc vai trò gần nhất từ host và không xoá phiên khi kho cũ còn tồn tại', async () => {
    localStorage.setItem('oniva_last_login_id', JSON.stringify({ role: 'partner', id: 'gv@example.com' }))
    vi.spyOn(host, 'isNative').mockReturnValue(true)
    const calls: string[] = []
    vi.spyOn(host, 'callHostFn').mockImplementation(async (names, args) => {
      calls.push(names[0] ?? '')
      if (names[0] !== 'getUserInfo') return { ok: true, data: {} }
      return {
        ok: true,
        data: { accessToken: args?.sessionRole === 'partner' ? 'lecturer-token' : 'old-student-token', sessionRole: args?.sessionRole },
      }
    })

    await expect(initSession()).resolves.toMatchObject({ role: 'partner', session: { accessToken: 'lecturer-token' } })
    expect(calls).toEqual(['getUserInfo'])
  })

  it('thử lại getUserInfo khi host chưa trả phiên ở lần đọc đầu', async () => {
    localStorage.setItem('oniva_last_login_id', JSON.stringify({ role: 'partner', id: 'gv@example.com' }))
    vi.spyOn(host, 'isNative').mockReturnValue(true)
    let reads = 0
    vi.spyOn(host, 'callHostFn').mockImplementation(async (names) => {
      if (names[0] !== 'getUserInfo') return { ok: true, data: {} }
      return ++reads < 3 ? { ok: false, data: {} } : { ok: true, data: { accessToken: 'lecturer-token', sessionRole: 'partner' } }
    })

    await expect(initSession()).resolves.toMatchObject({ role: 'partner', session: { accessToken: 'lecturer-token' } })
    expect(reads).toBe(3)
  })

  it('kết quả getUserInfo cũ không ghi đè phiên vừa saveAuth', async () => {
    vi.spyOn(host, 'isNative').mockReturnValue(true)
    let finishRead!: (value: { ok: boolean; data: Record<string, unknown> }) => void
    const oldRead = new Promise<{ ok: boolean; data: Record<string, unknown> }>((resolve) => (finishRead = resolve))
    let reads = 0
    vi.spyOn(host, 'callHostFn').mockImplementation(async (names) => {
      if (names[0] !== 'getUserInfo') return { ok: true, data: {} }
      return ++reads === 1 ? oldRead : { ok: false, data: {} }
    })

    const reading = initSession()
    await saveSession({ accessToken: 'new-lecturer-token' }, 'partner')
    finishRead({ ok: false, data: {} })
    await reading
    expect(sessionFor('partner')?.accessToken).toBe('new-lecturer-token')
  })

  it('SuperApp Flutter có khoá không gọi logout trước saveAuth khi giảng viên mở khoá', async () => {
    ;(window as Window & { flutter_inappwebview?: unknown }).flutter_inappwebview = {}
    vi.spyOn(host, 'isNative').mockReturnValue(true)
    vi.spyOn(host, 'hasHostFn').mockImplementation((name) => name === 'reportUnlockFailed')
    const calls: string[] = []
    vi.spyOn(host, 'callHostFn').mockImplementation(async (names) => {
      calls.push(names[0] ?? '')
      return { ok: true, data: {} }
    })

    await saveSession({ accessToken: 'new-lecturer-token' }, 'partner')
    expect(calls).toEqual(['saveAuth'])
    expect(sessionFor('partner')?.accessToken).toBe('new-lecturer-token')
  })

  it('SuperApp đổi sinh viên sang giảng viên rồi về sinh viên trong một kho phiên', async () => {
    ;(window as Window & { flutter_inappwebview?: unknown }).flutter_inappwebview = {}
    vi.spyOn(host, 'isNative').mockReturnValue(true)
    vi.spyOn(host, 'hasHostFn').mockImplementation((name) => name === 'reportUnlockFailed')
    let stored: Record<string, unknown> = {}
    const calls: string[] = []
    vi.spyOn(host, 'callHostFn').mockImplementation(async (names, args) => {
      calls.push(names[0] ?? '')
      if (names[0] === 'saveAuth') stored = { ...args }
      return { ok: true, data: names[0] === 'getUserInfo' ? stored : {} }
    })

    for (const [role, token] of [
      ['customer', 'student-1'],
      ['partner', 'lecturer-1'],
      ['customer', 'student-2'],
    ] as const) {
      await saveSession({ accessToken: token }, role)
      expect(sessionFor(role)?.accessToken).toBe(token)
      await expect(initSession()).resolves.toMatchObject({ role, session: { accessToken: token } })
    }
    expect(calls.filter((name) => name === 'saveAuth')).toHaveLength(3)
    expect(calls).not.toContain('logout')
  })
})

it('window.atcorp: saveAuth / getUserInfo / logout', async () => {
  let stored: Record<string, unknown> = {}
  const saveAuth = vi.fn(async (payload: Record<string, unknown>) => {
    stored = payload
  })
  const getUserInfo = vi.fn(async () => stored)
  const logout = vi.fn(async () => {
    stored = {}
  })
  ;(window as unknown as { atcorp?: unknown }).atcorp = { saveAuth, getUserInfo, logout }
  await saveSession({ accessToken: 'host-token' }, 'customer')
  expect(saveAuth).toHaveBeenCalledWith(expect.objectContaining({ accessToken: 'host-token', sessionRole: 'customer' }))
  await expect(initSession()).resolves.toMatchObject({ session: { accessToken: 'host-token' } })
  await clearSession()
  expect(logout).toHaveBeenCalledOnce()
})

it('window.atcorp: saved=false thì không coi là đã đăng nhập', async () => {
  ;(window as unknown as { atcorp?: unknown }).atcorp = { saveAuth: vi.fn(async () => ({ saved: false })) }
  await expect(saveSession({ accessToken: 'rejected-token' }, 'customer')).rejects.toThrow()
  expect(session()).toBeNull()
})
