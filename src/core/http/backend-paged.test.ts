import { describe, expect, it } from 'vitest'
import { fromPagedDto, itemsOf, pageQuery } from './backend-paged'

describe('backend-paged', () => {
  it('đổi tham số trang sang tên backend', () => {
    expect(pageQuery({ page: 2, pageSize: 20 })).toEqual({ pageNumber: 2, pageSize: 20 })
  })

  it('lấy phần tử từ trang hoặc mảng trần, null thì rỗng', () => {
    expect(itemsOf({ Items: [1, 2] })).toEqual([1, 2])
    expect(itemsOf([3])).toEqual([3])
    expect(itemsOf({ Items: null })).toEqual([])
    expect(itemsOf(null)).toEqual([])
  })

  it('suy ra còn trang sau theo TotalPages', () => {
    const p = fromPagedDto({ Items: [{ v: 1 }], TotalItems: 3, TotalPages: 3 }, { page: 1, pageSize: 1 }, (x) => x.v)
    expect(p).toEqual({ items: [1], page: 1, pageSize: 1, total: 3, hasMore: true })
    expect(fromPagedDto({ Items: [], TotalPages: 1 }, { page: 1, pageSize: 20 }, (x) => x).hasMore).toBe(false)
  })
})
