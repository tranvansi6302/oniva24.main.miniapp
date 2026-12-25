import { describe, expect, it } from 'vitest'
import { applyQuickFilter, filterMarket, FOOD_CATEGORIES, listMarket, marketCategories, sortByDistance, sortFood } from '@/shared/market/data'

describe('market data', () => {
  it('lọc theo nhóm và từ khoá không phân biệt hoa thường', () => {
    const food = listMarket('food')
    expect(filterMarket(food, 'Cơm', '').map((x) => x.id)).toEqual(['f1'])
    expect(filterMarket(food, '', 'BÚN BÒ').map((x) => x.id)).toEqual(['f2'])
    expect(filterMarket(food, 'Cơm', 'bún')).toEqual([])
  })

  it('mỗi loại món có ít nhất một quán, quán gần xếp trước', () => {
    const food = listMarket('food')
    for (const c of FOOD_CATEGORIES) expect(filterMarket(food, c.name, '').length).toBeGreaterThan(0)
    expect(sortByDistance(food)[0]!.id).toBe('f6')
  })

  it('lọc nhanh: giá tăng dần, việc theo giờ, tin thoả thuận', () => {
    expect(applyQuickFilter(listMarket('stay'), 'low').map((x) => x.amount)).toEqual([350000, 480000, 1250000])
    expect(applyQuickFilter(listMarket('job'), 'hour')).toHaveLength(1)
    expect(applyQuickFilter(listMarket('job'), 'month')).toHaveLength(2)
    expect(applyQuickFilter(listMarket('ads'), 'deal')).toHaveLength(1)
  })

  it('nhóm không lặp', () => {
    expect(marketCategories('ocop')).toEqual(['Đồ uống', 'Thực phẩm', 'Gia vị'])
  })
})

describe('sortFood', () => {
  const food = listMarket('food')

  it('đánh giá cao trước, giá thấp trước', () => {
    const rating = sortFood(food, 'rating').map((x) => x.rating ?? 0)
    expect(rating).toEqual([...rating].sort((a, b) => b - a))
    expect(sortFood(food, 'price')[0].price).toBe('Từ 15.000đ')
    expect(sortFood(food, 'near')[0].id).toBe('f6')
  })
})
