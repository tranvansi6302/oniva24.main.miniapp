import { publicApi } from '@/core/http/public-api'

/** Một dòng bản dịch từ server. */
export type LangDto = { id: string; vn?: string | null; en?: string | null; isActived?: boolean | null; description?: string | null }
/** Dạng gọn app lưu và dùng: bỏ mô tả, bỏ dòng tắt / rỗng. */
export type Lang = { id: string; vn: string; en: string }

export const toLangs = (rows: LangDto[]): Lang[] =>
  rows
    .filter((r) => r?.id && r.isActived !== false && (r.vn?.trim() || r.en?.trim()))
    .map((r) => ({ id: r.id, vn: r.vn?.trim() ?? '', en: r.en?.trim() ?? '' }))

/** GET /common/Lang (công khai) → chuỗi JSON đã thu gọn, để lưu và so hash. */
export const fetchLangsRaw = async () => JSON.stringify(toLangs((await publicApi.get<LangDto[]>('/common/Lang')) ?? []))
