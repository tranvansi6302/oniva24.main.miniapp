import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, sessionExpired } from './api'
import { saveSession, session } from '@/core/auth/session'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const authOf = (init?: RequestInit) => (init?.headers as Record<string, string> | undefined)?.Authorization

afterEach(() => vi.unstubAllGlobals())

describe('api (client của app)', () => {
  it('gắn access token thô (không "Bearer"); auth: false thì không', async () => {
    await saveSession({ accessToken: 'tok1' }, 'partner')
    const fetch = vi.fn(() => Promise.resolve(json(200, { a: 1 })))
    vi.stubGlobal('fetch', fetch)
    await api.get('/me')
    await api.get('/public', { auth: false })
    const calls = fetch.mock.calls as unknown as [string, RequestInit][]
    expect(authOf(calls[0]![1])).toBe('tok1')
    expect(authOf(calls[1]![1])).toBeUndefined()
  })

  it('401 → làm mới token một lần rồi gọi lại với token mới', async () => {
    await saveSession({ accessToken: 'old', refreshToken: 'r1' }, 'partner')
    const fetch = vi.fn((url: string, init?: RequestInit) => {
      if (url.endsWith('/auth/refresh')) return Promise.resolve(json(200, { accessToken: 'new' }))
      return Promise.resolve(authOf(init) === 'new' ? json(200, { ok: true, data: 'xong' }) : json(401, {}))
    })
    vi.stubGlobal('fetch', fetch)
    await expect(api.get('/me')).resolves.toBe('xong')
    expect(session()?.accessToken).toBe('new')
    expect(session()?.refreshToken).toBe('r1')
    // refresh gửi cả cặp token hiện tại (API DEFINE 2.4)
    const refreshCall = (fetch.mock.calls as unknown as [string, RequestInit][]).find(([u]) => u.endsWith('/auth/refresh'))!
    expect(JSON.parse(String(refreshCall[1].body))).toEqual({ accessToken: 'old', refreshToken: 'r1' })
  })

  it('làm mới thất bại → xoá phiên, báo sessionExpired', async () => {
    await saveSession({ accessToken: 'old', refreshToken: 'r1' }, 'partner')
    const before = sessionExpired()
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(json(401, { message: 'Unauthorized' }))),
    )
    await expect(api.get('/me')).rejects.toMatchObject({ status: 401 })
    expect(session()).toBeNull()
    expect(sessionExpired()).not.toBe(before)
  })

  it('bộ nhớ giữ token cũ nhưng host đã có phiên mới → đọc lại host, gọi lại bằng token mới, không làm mới, không xoá phiên', async () => {
    await saveSession({ accessToken: 'stale', refreshToken: 'r-stale' }, 'partner')
    // mini app khác ghi phiên mới lên kho (trình duyệt: sessionStorage) lúc app này giữ token cũ trong bộ nhớ
    sessionStorage.setItem('homebooking_session', JSON.stringify({ role: 'partner', session: { accessToken: 'from-host', refreshToken: 'r-host' } }))
    const before = sessionExpired()
    const fetch = vi.fn((_url: string, init?: RequestInit) =>
      Promise.resolve(authOf(init) === 'from-host' ? json(200, { ok: true, data: 'xong' }) : json(401, {})),
    )
    vi.stubGlobal('fetch', fetch)
    await expect(api.get('/me')).resolves.toBe('xong')
    expect((fetch.mock.calls as unknown as [string][]).some(([url]) => url.endsWith('/auth/refresh'))).toBe(false)
    expect(session()?.accessToken).toBe('from-host')
    expect(sessionExpired()).toBe(before)
  })
})
