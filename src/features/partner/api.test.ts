import { describe, expect, it } from 'vitest'
import { availabilityHours, filterPartnerServices, formatAvailabilityTime, toPartnerDetail, toPartnerServiceItem } from '@/features/partner/api'
import type { PartnerServiceItem } from '@/features/partner/types'

describe('partner map', () => {
  it('dịch vụ: giá lấy theo thứ tự bảng giá → FromPrice → … , 0 coi như không có', () => {
    expect(toPartnerServiceItem({ Id: 7, ServiceId: 101, SerName: ' Tắm bé ', PartnerServicePricing: { SpPriceTotal: 250000 }, Price: 1 })).toMatchObject({
      id: '7',
      serviceId: '101',
      name: 'Tắm bé',
      price: 250000,
      approved: true,
    })
    expect(toPartnerServiceItem({ ServiceId: 102, PartnerServicePricing: { SpPriceTotal: 0 }, MinPrice: null, BasePrice: 90000 })).toMatchObject({
      id: '102',
      serviceId: '102',
      price: 90000,
    })
    expect(toPartnerServiceItem({ Id: 3 }).price).toBeUndefined()
  })

  it('dịch vụ: duyệt khi có một trạng thái = 1, không trả trạng thái thì coi là đã duyệt', () => {
    expect(toPartnerServiceItem({ Id: 1, PartnerServiceStatus: 0, IsActived: 1 }).approved).toBe(true)
    expect(toPartnerServiceItem({ Id: 1, PartnerServiceStatus: 0 }).approved).toBe(false)
    expect(toPartnerServiceItem({ Id: 1, Status: null }).approved).toBe(true)
  })

  it('giờ: chuỗi, số phút trong ngày, chuỗi lạ giữ nguyên', () => {
    expect(formatAvailabilityTime('08:30:00')).toBe('8:30')
    expect(formatAvailabilityTime(1020)).toBe('17:00')
    expect(formatAvailabilityTime('sáng')).toBe('sáng')
    expect(formatAvailabilityTime(null)).toBe('')
  })

  it('giờ hoạt động: cùng giờ → một khung; khác giờ → khung hôm nay; bỏ lịch đã tắt', () => {
    expect(
      availabilityHours([
        { PartnerAvailStart: '08:00', PartnerAvailEnd: '17:00', PartnerAvailDay: 1 },
        { PartnerAvailStart: '08:00', PartnerAvailEnd: '17:00', PartnerAvailDay: 2 },
      ]),
    ).toBe('8:00 - 17:00')
    const rules = [
      { PartnerAvailStart: '08:00', PartnerAvailEnd: '12:00', PartnerAvailDay: 1 },
      { PartnerAvailStart: '13:00', PartnerAvailEnd: '18:00', PartnerAvailDay: 2 },
      { PartnerAvailStart: '06:00', PartnerAvailEnd: '07:00', PartnerAvailDay: 3 },
    ]
    expect(availabilityHours(rules, 2)).toBe('13:00 - 18:00')
    expect(availabilityHours(rules, 0)).toBe('8:00 - 12:00, 13:00 - 18:00')
    expect(availabilityHours([{ PartnerAvailStart: '08:00', PartnerAvailEnd: '17:00', IsActived: 0 }])).toBe('')
    expect(availabilityHours(null)).toBe('')
  })

  it('chi tiết: dùng lại phần chung của đối tác, null thành giá trị rỗng', () => {
    const d = toPartnerDetail({
      Id: 4,
      PartnerName: 'Spa Mẹ Bé An',
      Img: 'a.png',
      CoverImg: null,
      AvgRating: 4.8,
      ReviewCount: 120,
      PartnerReceiveRadiusKm: null,
      ServiceRadius: 10,
      PartnerBiography: '  Chuyên chăm sóc mẹ và bé ',
      ExperienceYears: '5 năm',
      ServedCount: 0,
      BookingCount: 35,
      WebsiteLocalizationWard: { Name: 'Phường Bến Nghé', ParentWard: { Name: 'TP. Hồ Chí Minh' } },
      PartnerServices: [{ Id: 10, ServiceId: 101, SerName: 'Tắm bé' }],
    })
    expect(d).toMatchObject({
      id: '4',
      name: 'Spa Mẹ Bé An',
      avatar: 'a.png',
      cover: 'a.png',
      rating: 4.8,
      reviewCount: 120,
      receiveRadiusKm: 10,
      biography: 'Chuyên chăm sóc mẹ và bé',
      experienceYears: '5',
      servedCount: 35,
      workingHours: '',
      location: 'TP. Hồ Chí Minh, Phường Bến Nghé',
    })
    expect(d.services).toHaveLength(1)
  })

  it('chi tiết: năm kinh nghiệm lấy từ dịch vụ khi hồ sơ không có; giờ từ Open/Close', () => {
    const d = toPartnerDetail({
      Id: 5,
      OpenTime: '7:00',
      CloseTime: '21:00',
      Services: [
        { Id: 1, PartnerServiceYearsExp: '3' },
        { Id: 2, PartnerServiceYearsExp: 6 },
      ],
    })
    expect(d).toMatchObject({ experienceYears: '6', workingHours: '7:00 - 21:00', servedCount: undefined, receiveRadiusKm: 0 })
  })
})

describe('filterPartnerServices', () => {
  const item = (id: string, name: string, price?: number): PartnerServiceItem => ({ id, serviceId: id, name, image: '', price, rating: 0, approved: true })
  const list = [
    item('1', 'Tắm bé sơ sinh', 300000),
    item('2', 'Massage mẹ sau sinh', 500000),
    item('3', 'Vệ sinh máy lạnh'),
    item('4', 'Tắm bé tại nhà', 200000),
  ]

  it('tìm không dấu', () => {
    expect(filterPartnerServices(list, 'tam be', 'default').map((s) => s.id)).toEqual(['1', '4'])
  })

  it('xếp theo giá, "Liên hệ" luôn cuối', () => {
    expect(filterPartnerServices(list, '', 'priceAsc').map((s) => s.id)).toEqual(['4', '1', '2', '3'])
    expect(filterPartnerServices(list, '', 'priceDesc').map((s) => s.id)).toEqual(['2', '1', '4', '3'])
  })
})
