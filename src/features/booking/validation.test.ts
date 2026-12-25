import { describe, expect, it } from 'vitest'
import { normalizePhone, validateContact, validateSchedule } from '@/features/booking/validation'

const NOW = new Date(2026, 11, 1, 14, 20)
const contact = { name: 'Nguyễn Văn A', phone: '0901234567', address: '12 Lê Lợi, Bến Nghé, TP.HCM' }
const schedule = { serviceId: '5', scheduled: true, date: '2026-12-01', slot: '15:00' }

describe('normalizePhone', () => {
  it('bỏ mọi ký tự không phải số', () => {
    expect(normalizePhone(' 090 123-4567 ')).toBe('0901234567')
  })
})

describe('validateContact', () => {
  it('hợp lệ', () => {
    expect(validateContact(contact)).toBeUndefined()
    expect(validateContact({ ...contact, phone: '090.123.4567' })).toBeUndefined()
  })

  it('báo lỗi đầu tiên theo thứ tự tên → SĐT → địa chỉ', () => {
    expect(validateContact({ name: ' ', phone: '', address: '' })).toBe('BOOKING_ERROR_NAME_M')
    expect(validateContact({ ...contact, phone: '' })).toBe('BOOKING_ERROR_PHONE_M')
    expect(validateContact({ ...contact, phone: '090123456' })).toBe('BOOKING_ERROR_PHONE_LENGTH_M')
    expect(validateContact({ ...contact, phone: '+84901234567' })).toBe('BOOKING_ERROR_PHONE_LENGTH_M')
    expect(validateContact({ ...contact, address: '  ' })).toBe('BOOKING_ERROR_ADDRESS_M')
  })
})

describe('validateSchedule', () => {
  it('phải chọn dịch vụ', () => {
    expect(validateSchedule({ ...schedule, serviceId: undefined }, NOW)).toBe('BOOKING_ERROR_SERVICE_M')
  })

  it('đặt ngay: không cần ngày giờ', () => {
    expect(validateSchedule({ serviceId: '5', scheduled: false, date: '', slot: '' }, NOW)).toBeUndefined()
  })

  it('hẹn trước: cần ngày + khung giờ còn trống', () => {
    expect(validateSchedule(schedule, NOW)).toBeUndefined()
    expect(validateSchedule({ ...schedule, slot: '' }, NOW)).toBe('BOOKING_ERROR_SCHEDULE_M')
    expect(validateSchedule({ ...schedule, slot: '14:15' }, NOW)).toBe('BOOKING_ERROR_PAST_SLOT_M')
    expect(validateSchedule({ ...schedule, date: '2026-11-30' }, NOW)).toBe('BOOKING_ERROR_PAST_SLOT_M')
    expect(validateSchedule({ ...schedule, date: '2026-12-02', slot: '08:00' }, NOW)).toBeUndefined()
  })
})
