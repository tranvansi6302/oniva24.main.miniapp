import { describe, expect, it } from 'vitest'
import type { ServiceCatalog } from '@/shared/catalog/types'
import { withoutMedical } from '@/shared/catalog/review-filter'

const item = (x: Partial<ServiceCatalog> & { id: string; name: string }): ServiceCatalog => ({
  code: '',
  description: '',
  content: '',
  icon: '',
  active: true,
  ...x,
})

describe('withoutMedical', () => {
  it('bỏ danh mục y tế theo mã, dịch vụ con của nó và dịch vụ có tên y tế', () => {
    const out = withoutMedical([
      item({ id: '1', name: 'Vệ sinh' }),
      item({ id: '2', name: 'Nhóm lạ', code: 'HLTH_HOME' }),
      item({ id: '3', name: 'Dọn nhà', parentId: '1' }),
      item({ id: '4', name: 'Dịch vụ con', parentId: '2' }),
      item({ id: '5', name: 'Xét nghiệm máu tại nhà', parentId: '1' }),
      item({ id: '6', name: 'Chăm sóc sức khỏe', parentId: '1' }),
    ])
    expect(out.map((x) => x.id)).toEqual(['1', '3'])
  })

  it('bỏ massage, xăm, người già, đồ uống có cồn; giữ làm đẹp và thú cưng thường', () => {
    const names = ['Massage body', 'Phun xăm', 'Waxing tắm trắng', 'Khám thú cưng', 'Bartender', 'Sau sinh', 'Makeup & Hair', 'Tắm thú cưng', 'Tắm bé']
    const out = withoutMedical([item({ id: 'e', name: 'Nhóm', code: 'ELDER_CARE' }), ...names.map((name, i) => item({ id: String(i), name }))])
    expect(out.map((x) => x.name)).toEqual(['Makeup & Hair', 'Tắm thú cưng', 'Tắm bé'])
  })

  it('giữ nguyên danh sách không có mục y tế', () => {
    const list = [item({ id: '1', name: 'Giặt ủi' })]
    expect(withoutMedical(list)).toEqual(list)
  })
})
