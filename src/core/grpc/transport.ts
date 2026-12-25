import { GrpcWebFetchTransport } from '@protobuf-ts/grpcweb-transport'
import type { RpcTransport } from '@protobuf-ts/runtime-rpc'
import { HttpError } from 'oniva-kit/http/http-error'
import { createMockFetch } from 'oniva-kit/http/mock'
import { env } from '@/core/config/env'
import { createMockTransport } from '@/core/grpc/mock-transport'
import { grpcWebFetch } from '@/core/http/grpc-web-fetch'

const cache = new Map<string, RpcTransport>()

/**
 * gRPC-web transport (định dạng nhị phân) cho một service. `baseUrl` là gốc của service trên gateway; client sinh ra từ
 * src/protos tự nối thêm `/<Package.Service>/<Method>`. Mỗi gốc dùng chung một transport (fetch tái dùng kết nối HTTP/2).
 * Mọi request gửi kèm `X-User-Agent: miniapp`; API cần đăng nhập truyền thêm `{ meta: authMeta() }` (@/core/auth/auth-meta) vào từng lời gọi.
 * `pnpm dev:mock`: trả transport giả, mock khai báo ở features/<tên>/mock.ts (xem mock-transport.ts).
 */
export const grpcTransport = (baseUrl: string, envName: string): RpcTransport => {
  // `import.meta.env.DEV` viết thẳng ở đây để bản build bỏ hẳn code mock
  const useMock = import.meta.env.DEV && env.apiMock
  if (!useMock && !baseUrl) throw new HttpError({ kind: 'network', message: `Chưa cấu hình địa chỉ máy chủ (${envName} trong .env)` })
  const key = useMock ? 'mock' : baseUrl
  let transport = cache.get(key)
  if (!transport) {
    transport =
      import.meta.env.DEV && env.apiMock
        ? createMockTransport(createMockFetch('/'))
        : new GrpcWebFetchTransport({
            baseUrl,
            format: 'binary',
            timeout: env.apiTimeout,
            meta: { 'X-User-Agent': 'miniapp' },
            fetch: grpcWebFetch,
            // fetchInit: { credentials: 'include' },
          })
    cache.set(key, transport)
  }
  return transport
}

/** Service tài khoản (lệnh): Đăng nhập, Đăng ký, Đặt lại mật khẩu, sửa hồ sơ / sổ địa chỉ… */
export const accountCommandTransport = () => grpcTransport(env.grpc.accountCommand, 'VITE_API_ACCOUNT_COMMAND_URL')
/** Service tài khoản & đối tác (truy vấn): hồ sơ người dùng, sổ địa chỉ, danh sách / chi tiết đối tác… */
export const accountsQueryTransport = () => grpcTransport(env.grpc.accountsQuery, 'VITE_API_ACCOUNTS_URL')
/** Service dùng chung (truy vấn): tin tức, danh mục tin, địa giới hành chính, ngôn ngữ, icon… */
export const commonsQueryTransport = () => grpcTransport(env.grpc.commonsQuery, 'VITE_API_COMMONS_URL')
/** Service đặt lịch / danh mục dịch vụ (truy vấn). */
export const bookingsQueryTransport = () => grpcTransport(env.grpc.bookingsQuery, 'VITE_API_QUERY_BOOKINGS_URL')
/** Service miniapp (truy vấn): menu tài khoản… */
export const miniappsQueryTransport = () => grpcTransport(env.grpc.miniappsQuery, 'VITE_API_MINIAPPS_URL')
