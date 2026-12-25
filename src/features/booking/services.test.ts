import { describe, expect, it } from 'vitest'
import type { ServiceCatalog } from '@/shared/catalog/types'
import { groupServices, isPremiumService, searchServices, toBookingService } from '@/features/booking/services'

const item = (x: Partial<ServiceCatalog> & { id: string; name: string }): ServiceCatalog => ({
  code: '',
  description: '',
  content: '',
  icon: '',
  active: true,
  ...x,
})

describe('groupServices', () => {
  it('gom dịch vụ con theo danh mục gốc (dùng icon danh mục gốc), bỏ danh mục rỗng và mục đã tắt', () => {
    const groups = groupServices([
      item({ id: '1', name: 'Mẹ và bé', icon: 'parent.png' }),
      item({ id: '2', name: 'Dọn dẹp' }),
      item({ id: '3', name: 'Trống' }),
      item({ id: '4', name: 'Tắm bé', parentId: '1', description: 'Tại nhà', icon: 'a.png' }),
      item({ id: '5', name: 'Massage mẹ', parentId: '1' }),
      item({ id: '6', name: 'Vệ sinh nhà', parentId: '2' }),
      item({ id: '7', name: 'Đã tắt', parentId: '2', active: false }),
      item({ id: '8', name: 'Danh mục tắt', active: false }),
      item({ id: '9', name: 'Con của mục tắt', parentId: '8' }),
    ])
    expect(groups).toEqual([
      {
        id: '1',
        name: 'Mẹ và bé',
        items: [
          { id: '4', name: 'Tắm bé', description: 'Tại nhà', image: 'parent.png' },
          { id: '5', name: 'Massage mẹ', description: '', image: 'parent.png' },
        ],
      },
      { id: '2', name: 'Dọn dẹp', items: [{ id: '6', name: 'Vệ sinh nhà', description: '', image: '' }] },
    ])
  })

  it('danh sách rỗng', () => {
    expect(groupServices([])).toEqual([])
  })
})

describe('searchServices', () => {
  const items = [toBookingService(item({ id: '1', name: 'Tắm bé', description: 'Chuyên viên tới nhà' })), toBookingService(item({ id: '2', name: 'Vệ sinh' }))]

  it('theo tên hoặc mô tả, không phân biệt hoa thường', () => {
    expect(searchServices(items, 'TẮM').map((x) => x.id)).toEqual(['1'])
    expect(searchServices(items, 'tới nhà').map((x) => x.id)).toEqual(['1'])
    expect(searchServices(items, '  ')).toBe(items)
    expect(searchServices(items, 'không có')).toEqual([])
  })
})

describe('isPremiumService', () => {
  it('nhận premium / chuyên sâu / vip', () => {
    expect(isPremiumService('Vệ sinh Premium')).toBe(true)
    expect(isPremiumService('Chăm sóc CHUYÊN SÂU')).toBe(true)
    expect(isPremiumService('Gói VIP')).toBe(true)
    expect(isPremiumService('Tắm bé')).toBe(false)
  })
})
