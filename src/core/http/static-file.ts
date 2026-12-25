/**
 * Tải file tĩnh (svg, ảnh) từ máy chủ cấu hình icon. Không phải API nên không qua `api`; luôn hỏi lại máy chủ (`no-cache`):
 * file chưa đổi thì máy chủ trả 304 (gần như không tốn), đổi rồi thì lấy bản mới dù URL giữ nguyên.
 */

/** Lúc dev: máy chủ test không cho CORS từ localhost nên đi qua proxy của Vite (vite.config.ts); bản build giữ nguyên URL. */
const viaDevProxy = (url: string): string => (import.meta.env.DEV ? url.replace(/^https:\/\/homebooking\.global(?=\/test-asset\/)/, '') : url)

/** Nội dung svg (chuỗi markup), lỗi nếu không phải svg. */
export const fetchSvgText = async (url: string): Promise<string> => {
  const res = await fetch(viaDevProxy(url), { cache: 'no-cache' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const text = (await res.text()).trim()
  if (!/^(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*<svg\b/i.test(text)) throw new Error('không phải SVG')
  // file tải từ trang icon thường kèm khối <metadata> (c2pa) nặng ~8 KB mà không vẽ gì: bỏ trước khi lưu / nhúng
  return text.replace(/<metadata[\s\S]*?<\/metadata>/gi, '').replace(/\sxmlns:c2pa="[^"]*"/g, '')
}

/** Dấu hiệu "file đã đổi" (ETag, không có thì Last-Modified / Content-Length); rỗng nếu đọc không được (vd. CORS không cho đọc header). */
export const fetchFileTag = async (url: string): Promise<string> => {
  try {
    const res = await fetch(viaDevProxy(url), { method: 'HEAD', cache: 'no-cache' })
    if (!res.ok) return ''
    return res.headers.get('etag') || res.headers.get('last-modified') || res.headers.get('content-length') || ''
  } catch {
    return ''
  }
}

/** Nội dung ảnh (để lưu vào IndexedDB, lần sau hiện ngay không chờ mạng). */
export const fetchBlob = async (url: string): Promise<Blob> => {
  const res = await fetch(viaDevProxy(url), { cache: 'no-cache' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.blob()
}
