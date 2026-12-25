// @vitest-environment node
import { RpcError } from '@protobuf-ts/runtime-rpc'
import { HttpError } from 'oniva-kit/http/http-error'
import { describe, expect, it } from 'vitest'
import { createMockTransport } from '@/core/grpc/mock-transport'
import { callRpc, unwrapResult } from '@/core/grpc/result'
import { UserAuthCommandClient } from '@/protos/user_auth_command.client'

const catchError = async (run: () => unknown) => {
  try {
    await run()
  } catch (e) {
    return e
  }
  throw new Error('không ném lỗi')
}

describe('unwrapResult', () => {
  it('thành công → data đã parse; không có data → null', () => {
    expect(unwrapResult<{ Id: number }>({ statusCode: 200, isSuccess: true, data: '{"Id":5}' })).toEqual({ Id: 5 })
    expect(unwrapResult({ statusCode: 200, isSuccess: true })).toBeNull()
  })

  it('statusCode 200 mà isSuccess tắt vẫn là thành công', () => {
    expect(unwrapResult({ statusCode: 200, isSuccess: false, data: '1' })).toBe(1)
  })

  it('lỗi nghiệp vụ → HttpError business, giữ messageCode ở `code`, statusCode ở `status`', async () => {
    const e = await catchError(() =>
      unwrapResult({ statusCode: 401, isSuccess: false, messageCode: 'ERR_USER_ACCOUNT_INVALID_CREDENTIALS', error: { details: ['sai mật khẩu'] } }),
    )
    expect(e).toBeInstanceOf(HttpError)
    expect(e).toMatchObject({ kind: 'business', status: 401, code: 'ERR_USER_ACCOUNT_INVALID_CREDENTIALS', message: 'sai mật khẩu' })
  })

  it('data không phải JSON → HttpError parse', async () => {
    expect(await catchError(() => unwrapResult({ statusCode: 200, isSuccess: true, data: '{x' }))).toMatchObject({ kind: 'parse' })
  })
})

describe('callRpc', () => {
  it('lỗi gRPC → HttpError theo mã: hết giờ = timeout, huỷ = aborted, còn lại = network', async () => {
    const reject = (code: string) => Promise.reject(new RpcError('x', code))
    expect(await catchError(() => callRpc(reject('DEADLINE_EXCEEDED')))).toMatchObject({ kind: 'timeout' })
    expect(await catchError(() => callRpc(reject('CANCELLED')))).toMatchObject({ kind: 'aborted' })
    expect(await catchError(() => callRpc(reject('UNAVAILABLE')))).toMatchObject({ kind: 'network', code: 'UNAVAILABLE' })
  })
})

describe('createMockTransport + client sinh từ proto', () => {
  it('gọi Login qua fetch giả: đúng đường dẫn, body JSON theo proto, kết quả đi qua callRpc', async () => {
    const seen: { url: string; body: unknown; headers: HeadersInit | undefined }[] = []
    const mockFetch: typeof fetch = async (input, init) => {
      seen.push({ url: String(input), body: JSON.parse(String(init?.body)), headers: init?.headers })
      return new Response(JSON.stringify({ statusCode: 200, isSuccess: true, data: '{"AccessToken":"tok"}' }), { status: 200 })
    }
    const client = new UserAuthCommandClient(createMockTransport(mockFetch))
    const data = await callRpc<{ AccessToken: string }>(
      client.login({ tel: { value: '0906174076' }, password: { value: 'pw' } }, { meta: { Authorization: 'Bearer t' } }),
    )
    expect(data).toEqual({ AccessToken: 'tok' })
    expect(seen[0]?.url).toBe('/UserAuth.UserAuthCommand/Login')
    expect(seen[0]?.body).toEqual({ Tel: '0906174076', Password: 'pw' })
    expect(seen[0]?.headers).toMatchObject({ Authorization: 'Bearer t' })
  })

  it('HTTP lỗi của mock → HttpError network', async () => {
    const client = new UserAuthCommandClient(createMockTransport(async () => new Response(JSON.stringify({ message: 'hỏng' }), { status: 500 })))
    expect(await catchError(() => callRpc(client.login({})))).toMatchObject({ kind: 'network' })
  })
})
