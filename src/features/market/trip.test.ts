import { describe, expect, it } from 'vitest'
import { estimateFare, estimateKm, VEHICLES } from '@/features/market/trip'

describe('giá tạm tính', () => {
  it('quãng đường trong 2-9 km và ổn định', () => {
    const km = estimateKm('200 Lý Thường Kiệt')
    expect(km).toBeGreaterThanOrEqual(2)
    expect(km).toBeLessThanOrEqual(9)
    expect(estimateKm(' 200 Lý Thường Kiệt ')).toBe(km)
  })

  it('giá làm tròn nghìn', () => {
    expect(estimateFare(VEHICLES.ride[0]!, 'abc') % 1000).toBe(0)
  })
})
