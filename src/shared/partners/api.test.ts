import { describe, expect, it } from 'vitest'
import { partnerLocation, partnerName, toPartner } from '@/shared/partners/api'

describe('partners map', () => {
  it('tên: ưu tiên PartnerName, rồi FullName, rồi ghép họ tên', () => {
    expect(partnerName({ PartnerName: ' Spa An ', FullName: 'X' })).toBe('Spa An')
    expect(partnerName({ FullName: 'Nguyễn A' })).toBe('Nguyễn A')
    expect(partnerName({ FirstName: 'Nguyễn', LastName: 'B' })).toBe('Nguyễn B')
  })

  it('vị trí: "Quận, Phường", thiếu địa giới thì dùng địa chỉ', () => {
    expect(partnerLocation({ WebsiteLocalizationWard: { Name: 'P1', ParentWard: { FullName: 'Quận 3' } } })).toBe('Quận 3, P1')
    expect(partnerLocation({ WebsiteLocalizationWard: null, Address: '12 Lê Lợi' })).toBe('12 Lê Lợi')
  })

  it('số lỗi / thiếu thành 0; trạng thái trống coi là đã duyệt', () => {
    const p = toPartner({ Id: 5, Rating: null, AvgRating: 4.5, ReviewCount: null, BookingCount: 12, PartnerStatus: null })
    expect(p).toMatchObject({ id: '5', rating: 4.5, reviewCount: 12, distance: 0, approved: true, available: true })
    expect(toPartner({ Id: 6, PartnerStatus: 0, PartnerIsAvailable: 0 })).toMatchObject({ approved: false, available: false })
  })
})
