import { describe, expect, it } from 'vitest'
import { shortenCategoryName } from '@/shared/catalog/display'
import { chunk, formatRadiusKm } from '@/features/services/display'

describe('shortenCategoryName', () => {
  it('giữ nguyên tên ngắn (bỏ khoảng trắng thừa)', () => {
    expect(shortenCategoryName('  Mẹ & bé ')).toBe('Mẹ & bé')
  })
  it('cắt ở khoảng trắng gần nhất', () => {
    expect(shortenCategoryName('Vệ sinh nhà cửa trọn gói')).toBe('Vệ sinh nhà')
  })
  it('không có chỗ cắt hợp lý thì lấy 2 từ đầu nếu vừa', () => {
    expect(shortenCategoryName('Giao hàng siêu-tốc-toàn-quốc')).toBe('Giao hàng')
  })
  it('từ quá dài thì cắt cứng', () => {
    expect(shortenCategoryName('Abcdefghijklmnopqrstu')).toBe('Abcdefghijklmn')
  })
})

describe('chunk', () => {
  it('chia trang, trang cuối có thể thiếu', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })
  it('danh sách rỗng thì không có trang', () => {
    expect(chunk([], 8)).toEqual([])
  })
})

describe('formatRadiusKm', () => {
  it('số nguyên không có phần thập phân', () => {
    expect(formatRadiusKm(3)).toBe('3')
    expect(formatRadiusKm(2.04)).toBe('2')
  })
  it('một chữ số thập phân', () => {
    expect(formatRadiusKm(2.46)).toBe('2.5')
  })
  it('không hợp lệ hoặc ≤ 0 là "0"', () => {
    expect(formatRadiusKm(0)).toBe('0')
    expect(formatRadiusKm(-1)).toBe('0')
    expect(formatRadiusKm(Number.NaN)).toBe('0')
  })
})
