import { describe, expect, it } from 'vitest'
import { joinAddress, toUserAddress } from '@/shared/addresses/api'

describe('addresses map', () => {
  it('joinAddress bỏ phần rỗng và phần trùng', () => {
    expect(joinAddress(['12 Lê Lợi', '', 'Phường 1', 'Phường 1', ' TP HCM '])).toBe('12 Lê Lợi, Phường 1, TP HCM')
  })

  it('toUserAddress lấy phường / tỉnh từ địa giới đi kèm', () => {
    expect(
      toUserAddress({
        Id: 3,
        AdrName: 'Nhà',
        AdrDetail: '12 Lê Lợi',
        AdrDefault: true,
        WardId: 70,
        WebsiteLocalizationWard: { Id: 70, Name: 'Bến Thành', FullName: 'Phường Bến Thành', ParentWard: { Id: 7, Name: 'Hồ Chí Minh' } },
      }),
    ).toMatchObject({
      id: '3',
      wardId: '70',
      wardName: 'Phường Bến Thành',
      provinceId: '7',
      provinceName: 'Hồ Chí Minh',
      fullText: '12 Lê Lợi, Phường Bến Thành, Hồ Chí Minh',
      isDefault: true,
    })
  })
})
