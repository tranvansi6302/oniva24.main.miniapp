import { describe, expect, it } from 'vitest'
import { toServiceCatalog } from '@/shared/catalog/api'

describe('toServiceCatalog', () => {
  it('chuẩn hoá DTO, danh mục gốc không có parentId', () => {
    expect(toServiceCatalog({ Id: 3, ServicePid: 0, SerName: ' Vệ sinh ', SerIcon: null, IsActived: 1 })).toEqual({
      id: '3',
      parentId: undefined,
      code: '',
      name: 'Vệ sinh',
      description: '',
      content: '',
      icon: '',
      type: undefined,
      active: true,
      createdAt: undefined,
    })
  })

  it('dịch vụ con giữ parentId; IsActived = 0 là tắt, thiếu là bật', () => {
    expect(toServiceCatalog({ Id: 9, ServicePid: 3, IsActived: 0 })).toMatchObject({ parentId: '3', active: false })
    expect(toServiceCatalog({ Id: 9 }).active).toBe(true)
  })
})
