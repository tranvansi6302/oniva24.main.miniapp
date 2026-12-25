import { ConfigLangQueryClient } from '@/protos/config_lang_query.client'
import { commonsQueryTransport } from '@/core/grpc/transport'
import { callRpc } from '@/core/grpc/result'
import localLangs from '@/core/http/fake-data/lang.json'

/** Một dòng bản dịch từ server (gRPC `Lang.LangService/GetAllLangs` trả PascalCase; hỗ trợ cả camelCase). */
export type LangDto = {
  id?: string
  Id?: string
  vn?: string | null
  Vn?: string | null
  en?: string | null
  En?: string | null
  isActived?: boolean | null
  IsActived?: boolean | null
  description?: string | null
  Description?: string | null
}
/** Dạng gọn app lưu và dùng: bỏ mô tả, bỏ dòng tắt / rỗng. */
export type Lang = { id: string; vn: string; en: string }

export const toLangs = (rows: LangDto[]): Lang[] =>
  rows
    .map((r) => ({
      id: (r?.id ?? r?.Id ?? '').trim(),
      vn: (r?.vn ?? r?.Vn ?? '').trim(),
      en: (r?.en ?? r?.En ?? '').trim(),
      active: r?.isActived !== false && r?.IsActived !== false,
    }))
    .filter((r) => r.id && r.active && (r.vn || r.en))
    .map(({ id, vn, en }) => ({ id, vn, en }))

const client = () => new ConfigLangQueryClient(commonsQueryTransport())

/** gRPC `ConfigLang.ConfigLangQuery/GetAllConfigLangsActived` (`VITE_API_COMMONS_URL`) → chuỗi JSON đã thu gọn, để lưu và so hash. */
export const fetchLangsRaw = async () => {
  const rows = (await callRpc<LangDto[]>(client().getAllConfigLangsActived({}))) ?? []
  // bản dịch của app (DEMO_…) nằm trong app; bản dịch server cấu hình đè lên khi trùng id
  const merged = new Map<string, Lang>()
  for (const l of toLangs([...(localLangs.data as LangDto[]), ...(Array.isArray(rows) ? rows : [])])) merged.set(l.id, l)
  return JSON.stringify([...merged.values()])
}
