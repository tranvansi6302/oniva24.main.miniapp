import { describe, expect, it } from 'vitest'
import { toWard } from '@/shared/locations/api'

describe('toWard', () => {
  it('Tỉnh / Thành phố không có parentId; thiếu FullName thì dùng Name', () => {
    expect(toWard({ Id: 1, WardPid: 0, Name: ' Hà Nội ', FullName: null })).toEqual({
      id: '1',
      parentId: undefined,
      name: 'Hà Nội',
      fullName: 'Hà Nội',
      latitude: undefined,
      longitude: undefined,
    })
  })

  it('Phường / Xã giữ parentId và toạ độ', () => {
    expect(toWard({ Id: 7, WardPid: 1, Name: 'Ba Đình', FullName: 'Phường Ba Đình', Latitude: 21.03, Longitude: 105.8 })).toMatchObject({
      parentId: '1',
      fullName: 'Phường Ba Đình',
      latitude: 21.03,
    })
  })
})
