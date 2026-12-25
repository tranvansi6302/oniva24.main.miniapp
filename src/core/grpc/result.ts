import { RpcError } from '@protobuf-ts/runtime-rpc'
import { defaultMessage, HttpError, type HttpErrorKind } from 'oniva-kit/http/http-error'

/**
 * Mọi service gRPC của backend đều trả `CommonResult` (src/protos/result.proto): `data` là chuỗi JSON (key PascalCase),
 * lỗi nghiệp vụ nằm ở `isSuccess = false` + `messageCode` + `error.details`, KHÔNG phải mã lỗi gRPC.
 */
export type CommonResultLike = { statusCode: number; isSuccess: boolean; data?: string; messageCode?: string; error?: { details: string[] } }

/** Lỗi gRPC (mất mạng, quá giờ, bị huỷ…) → cùng kiểu `HttpError` với REST để UI xử lý một kiểu (`errorMessage(e)`). */
const fromRpcError = (e: RpcError): HttpError => {
  if (import.meta.env.DEV) {
    console.error('[gRPC RpcError]', { code: e.code, message: e.message, method: e.methodName, service: e.serviceName, meta: e.meta })
  }
  const kind: HttpErrorKind =
    e.code === 'DEADLINE_EXCEEDED' ? 'timeout' : e.code === 'CANCELLED' ? 'aborted' : e.code === 'UNAVAILABLE' || e.code === 'UNKNOWN' ? 'network' : 'http'
  return new HttpError({ kind, message: defaultMessage(kind), code: e.code, details: e.message })
}

/**
 * Mở CommonResult: lỗi nghiệp vụ → `HttpError` (kind `business`, `status` = statusCode, `code` = messageCode, vd. ERR_USER_ACCOUNT_INVALID_CREDENTIALS);
 * thành công → `data` đã JSON.parse (`null` khi không có data).
 */
export const unwrapResult = <T>(r: CommonResultLike): T => {
  // một số rpc chỉ đặt statusCode 200 mà không bật isSuccess
  if (!r.isSuccess && r.statusCode !== 200) {
    const detail = r.error?.details?.filter(Boolean).join(', ')
    const message = detail || (r.statusCode === 401 ? 'Phiên đăng nhập hết hạn hoặc chưa đăng nhập.' : defaultMessage('business'))
    if (import.meta.env.DEV) {
      console.warn('[gRPC BusinessError]', { statusCode: r.statusCode, messageCode: r.messageCode, details: r.error?.details })
    }
    throw new HttpError({ kind: 'business', message, status: r.statusCode, code: r.messageCode ?? '', details: r.error?.details })
  }
  if (!r.data) return null as T
  try {
    return JSON.parse(r.data) as T
  } catch {
    throw new HttpError({ kind: 'parse', message: defaultMessage('parse'), status: r.statusCode })
  }
}

/** Gọi một rpc unary (`client.login(...)`) và mở kết quả; lỗi mạng / gRPC cũng thành `HttpError`. */
export const callRpc = async <T>(rpc: PromiseLike<{ response: CommonResultLike }>): Promise<T> => {
  let result: CommonResultLike
  try {
    result = (await rpc).response
  } catch (e) {
    if (e instanceof HttpError) throw e
    if (e instanceof RpcError) throw fromRpcError(e)
    throw new HttpError({ kind: 'network', message: e instanceof Error && e.message ? e.message : defaultMessage('network') })
  }
  return unwrapResult<T>(result)
}
