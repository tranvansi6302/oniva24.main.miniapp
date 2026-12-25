/** Khung trailer `grpc-status: 0` (21 byte) bù khi middleware BE trả khung data CommonResult nhưng thiếu trailer gRPC-Web. */
const TRAILER_OK = new Uint8Array([0x80, 0, 0, 0, 16, ...new TextEncoder().encode('grpc-status: 0\r\n')])

const isMissingTrailer = (buf: Uint8Array): boolean => {
  let offset = 0
  let frames = 0
  while (offset + 5 <= buf.length) {
    const flags = buf[offset]!
    const len = ((buf[offset + 1]! << 24) | (buf[offset + 2]! << 16) | (buf[offset + 3]! << 8) | buf[offset + 4]!) >>> 0
    if (offset + 5 + len > buf.length) return false
    if ((flags & 0x80) !== 0) return false
    offset += 5 + len
    frames++
  }
  return frames > 0 && offset === buf.length
}

/** Bọc `fetch` cho gRPC-Web nhị phân: nếu BE trả HTTP 200 đủ khung data nhưng thiếu trailer, tự nối trailer OK để client giải mã được `CommonResult`. */
export const grpcWebFetch: typeof fetch = async (input, init) => {
  const res = await fetch(input, init)
  const ct = res.headers.get('content-type') ?? ''
  if (!res.ok || !ct.startsWith('application/grpc-web') || ct.includes('text') || res.headers.has('grpc-status')) return res
  const bytes = new Uint8Array(await res.arrayBuffer())
  if (!isMissingTrailer(bytes)) return new Response(bytes, { status: res.status, statusText: res.statusText, headers: res.headers })
  const merged = new Uint8Array(bytes.length + TRAILER_OK.length)
  merged.set(bytes, 0)
  merged.set(TRAILER_OK, bytes.length)
  return new Response(merged, { status: res.status, statusText: res.statusText, headers: res.headers })
}
