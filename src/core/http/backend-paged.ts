import { toPaged, type PageParams, type Paged } from 'oniva-kit/http/types'

/**
 * Trang dữ liệu backend Oniva24 trả: field viết hoa (`Items`, `TotalItems`…), tham số trang là `pageNumber` / `pageSize`.
 * Màn hình vẫn dùng `{ page, pageSize }` và `Paged<T>`: đổi tên ở đây, một chỗ.
 */
export type PagedDto<T> = {
  Items?: T[] | null
  PageNumber?: number | null
  PageSize?: number | null
  TotalItems?: number | null
  TotalPages?: number | null
}

/** Tham số trang gửi backend. */
export const pageQuery = (p: PageParams) => ({ pageNumber: p.page, pageSize: p.pageSize })

/** Phần tử của một trang (backend có endpoint trả thẳng mảng). */
export const itemsOf = <T>(raw: PagedDto<T> | T[] | null | undefined): T[] => (Array.isArray(raw) ? raw : (raw?.Items ?? []))

/** Trang backend → `Paged<U>` cho createPaged / InfiniteList. */
export const fromPagedDto = <T, U>(raw: PagedDto<T> | T[] | null | undefined, params: PageParams, map: (x: T) => U): Paged<U> =>
  Array.isArray(raw) || !raw
    ? toPaged(raw ?? [], params, map)
    : toPaged({ items: raw.Items, total: raw.TotalItems ?? undefined, totalPages: raw.TotalPages ?? undefined }, params, map)
