import { describe, expect, it } from 'vitest'
import { availableSlots, clampDate, dateAfter, formatDay, isSlotAvailable, pickSlot, TIME_SLOTS, toDateValue } from '@/features/booking/slots'

// 01/12/2026 14:20 giờ máy
const NOW = new Date(2026, 11, 1, 14, 20)

describe('TIME_SLOTS', () => {
  it('mỗi 15 phút trong ngày', () => {
    expect(TIME_SLOTS).toHaveLength(96)
    expect(TIME_SLOTS[0]).toBe('00:00')
    expect(TIME_SLOTS[1]).toBe('00:15')
    expect(TIME_SLOTS[95]).toBe('23:45')
  })
})

describe('ngày', () => {
  it('toDateValue / dateAfter theo giờ máy, qua tháng / năm', () => {
    expect(toDateValue(NOW)).toBe('2026-12-01')
    expect(dateAfter(0, NOW)).toBe('2026-12-01')
    expect(dateAfter(30, NOW)).toBe('2026-12-31')
    expect(dateAfter(31, NOW)).toBe('2027-01-01')
  })

  it('clampDate giữ ngày trong khoảng', () => {
    expect(clampDate('2026-11-30', '2026-12-01', '2026-12-31')).toBe('2026-12-01')
    expect(clampDate('2027-01-05', '2026-12-01', '2026-12-31')).toBe('2026-12-31')
    expect(clampDate('2026-12-10', '2026-12-01', '2026-12-31')).toBe('2026-12-10')
  })

  it('formatDay', () => {
    expect(formatDay('2026-12-01')).toBe('01/12/2026')
    expect(formatDay('')).toBe('')
  })
})

describe('khung giờ còn trống', () => {
  it('hôm nay: chỉ sau giờ hiện tại', () => {
    expect(isSlotAvailable('2026-12-01', '14:15', NOW)).toBe(false)
    expect(isSlotAvailable('2026-12-01', '14:30', NOW)).toBe(true)
    const today = availableSlots('2026-12-01', NOW)
    expect(today[0]).toBe('14:30')
    expect(today.at(-1)).toBe('23:45')
  })

  it('ngày khác: đủ cả ngày', () => {
    expect(availableSlots('2026-12-02', NOW)).toHaveLength(96)
  })

  it('cuối ngày: hết khung', () => {
    expect(availableSlots('2026-12-01', new Date(2026, 11, 1, 23, 50))).toEqual([])
  })

  it('pickSlot giữ khung đã chọn nếu còn, không thì khung sớm nhất', () => {
    expect(pickSlot('2026-12-01', '16:00', NOW)).toBe('16:00')
    expect(pickSlot('2026-12-01', '09:00', NOW)).toBe('14:30')
    expect(pickSlot('2026-12-01', '', NOW)).toBe('14:30')
    expect(pickSlot('2026-12-02', '', NOW)).toBe('00:00')
    expect(pickSlot('2026-12-01', '', new Date(2026, 11, 1, 23, 50))).toBe('')
  })
})
