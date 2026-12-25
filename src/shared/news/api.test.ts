import { describe, expect, it } from 'vitest'
import { toNewsPost } from '@/shared/news/api'

describe('toNewsPost', () => {
  it('đổi giây Unix sang ms, thiếu ngày đăng thì dùng ngày tạo', () => {
    expect(toNewsPost({ Id: 1, PublishedAt: 1_700_000_000 }).publishedAt).toBe(1_700_000_000_000)
    expect(toNewsPost({ Id: 1, PublishedAt: null, CreatedDate: 1_600_000_000 }).publishedAt).toBe(1_600_000_000_000)
    expect(toNewsPost({ Id: 1 }).publishedAt).toBe(0)
  })

  it('lấy tên danh mục từ NewsCategory', () => {
    expect(toNewsPost({ Id: 2, CategoryId: 4, PostTitle: ' Mẹo ', NewsCategory: { Id: 4, CateName: 'Sức khoẻ' } })).toMatchObject({
      id: '2',
      categoryId: '4',
      categoryName: 'Sức khoẻ',
      title: 'Mẹo',
    })
  })
})
