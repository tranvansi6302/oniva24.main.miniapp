import { env } from '@/core/config/env'
import { createHttpClient, type HttpClient } from 'homebooking-kit/http/http-client'
import { fakeConfigFetch } from './fake-config-api'
import { unwrapEnvelope } from 'homebooking-kit/http/envelope'

/**
 * Client cho API công khai, KHÔNG phụ thuộc phiên đăng nhập, i18n hay DOM: dùng được trong Web Worker
 * (core/cache/sync.worker.ts). Không gắn token; `env.configApiMock` thì dùng API giả (fake-config-api.ts). Màn hình vẫn dùng `api`.
 */
export const publicApi: HttpClient = createHttpClient({
  baseUrl: env.apiBaseUrl,
  timeout: env.apiTimeout,
  fetch: env.configApiMock ? fakeConfigFetch : undefined,
  unwrap: (body, c) => unwrapEnvelope(body, { method: c.method, url: c.path }),
})
