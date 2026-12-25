import { RpcError, UnaryCall, type MethodInfo, type RpcOptions, type RpcTransport } from '@protobuf-ts/runtime-rpc'

/**
 * Transport giả cho `pnpm dev:mock`: không gọi mạng, chuyển mỗi rpc unary thành `POST /<Package.Service>/<Method>` (body là JSON của request)
 * vào `fetch` giả của oniva-kit/http/mock. Mock của feature khai báo giống REST:
 *
 *   m.post('/UserAuth.UserAuthCommand/Login', ({ body }) => ({ statusCode: 200, isSuccess: true, data: JSON.stringify({ AccessToken: '…' }) }))
 *
 * Handler trả JSON của `CommonResult`; `mockError(status, …)` thành lỗi gRPC. Bản build không import file này (chỉ `import.meta.env.DEV && env.apiMock`).
 */
export const createMockTransport = (mockFetch: typeof fetch): RpcTransport => {
  const unsupported = (kind: string) => {
    throw new Error(`Mock gRPC chưa hỗ trợ ${kind}`)
  }
  return {
    mergeOptions: (options) => ({ ...options }),
    unary<I extends object, O extends object>(method: MethodInfo<I, O>, input: I, options: RpcOptions): UnaryCall<I, O> {
      const meta = Object.fromEntries(Object.entries(options.meta ?? {}).map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v]))
      const response = (async () => {
        const res = await mockFetch(`/${method.service.typeName}/${method.name}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...meta },
          body: JSON.stringify(method.I.toJson(input)),
          signal: options.abort,
        })
        const json = (await res.json().catch(() => null)) as { message?: string } | null
        if (!res.ok) throw new RpcError(json?.message ?? `Mock lỗi ${res.status}`, 'UNKNOWN')
        return method.O.fromJson(json as never)
      })()
      // lỗi chỉ cần ra ở `response` (callRpc await đúng promise đó); chặn cảnh báo "unhandled" ở các promise còn lại
      return new UnaryCall(
        method,
        meta,
        input,
        Promise.resolve({}),
        response,
        response.then(() => ({ code: 'OK', detail: '' })),
        Promise.resolve({}),
      )
    },
    serverStreaming: () => unsupported('server streaming'),
    clientStreaming: () => unsupported('client streaming'),
    duplex: () => unsupported('duplex streaming'),
  }
}
