import { describe, expect, it } from 'vitest'
import { formatDay, scheduleText } from '@/features/activity/schedule'

describe('formatDay', () => {
  it('yyyy-MM-dd → dd/MM/yyyy, chuỗi lạ giữ nguyên', () => {
    expect(formatDay('2026-12-01')).toBe('01/12/2026')
    expect(formatDay('')).toBe('')
    expect(formatDay('abc')).toBe('abc')
  })
})

describe('scheduleText', () => {
  it('có khung giờ: ngày • giờ', () => {
    expect(scheduleText({ date: '2026-12-05', timeSlot: '09:15' }, 'Đặt ngay')).toBe('05/12/2026 • 09:15')
    expect(scheduleText({ date: '2026-12-05', timeSlot: '09:15' }, 'Đặt ngay', ' ')).toBe('05/12/2026 09:15')
  })

  it('đặt ngay (không có khung giờ)', () => {
    expect(scheduleText({ date: '2026-12-05', timeSlot: '' }, 'Đặt ngay')).toBe('Đặt ngay')
  })
})
