import { describe, expect, it } from 'vitest'
import { isEdgeSwipe } from '@/app/native-back'

describe('isEdgeSwipe', () => {
  it('bắt đầu ở mép trái và kéo sang phải đủ xa', () => {
    expect(isEdgeSwipe(5, 120)).toBe(true)
  })
  it('chạm ở mép nhưng không kéo (nhấn nút) thì không tính', () => {
    expect(isEdgeSwipe(5, 12)).toBe(false)
  })
  it('bắt đầu giữa màn thì không tính', () => {
    expect(isEdgeSwipe(150, 300)).toBe(false)
  })
})
