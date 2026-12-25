import type { PageParams } from 'oniva-kit/http/types'

/** Helper bọc giá trị sang wrapper protobuf (`StringValue`, `Int32Value`, `BoolValue`, `PagingOption`). */
export const str = (v: string | undefined) => (v !== undefined ? { value: v } : undefined)

export const strTrim = (v: string | undefined) => {
  const s = v?.trim()
  return s ? { value: s } : undefined
}

export const i32 = (v: number | string | undefined) => {
  if (v === undefined || v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? { value: n } : undefined
}

export const bool = (v: boolean | undefined) => (v !== undefined ? { value: v } : undefined)

export const paging = (p: PageParams) => ({
  pageNumber: { value: p.page },
  pageSize: { value: p.pageSize },
})
