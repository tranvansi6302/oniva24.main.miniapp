import { describe, expect, it } from 'vitest'
import { newBookingId } from '@/shared/bookings/local-bookings'

describe('newBookingId', () => {
  it('"HB" + 8 số cuối của mốc thời gian', () => {
    expect(newBookingId(1_712_345_678_901)).toBe('HB45678901')
  })
})
