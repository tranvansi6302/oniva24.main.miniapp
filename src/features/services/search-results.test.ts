import { describe, expect, it } from 'vitest'
import type { ServiceCatalog } from '@/shared/catalog/types'
import { buildSearchResults } from '@/features/services/search-results'

const item = (id: string, name: string, extra: Partial<ServiceCatalog> = {}): ServiceCatalog => ({
  id,
  code: '',
  name,
  description: '',
  content: '',
  icon: '',
  active: true,
  ...extra,
})

const categories = [item('1', 'Mẹ & bé'), item('2', 'Vệ sinh')]
const services = [
  item('10', 'Tắm bé sơ sinh', { parentId: '1' }),
  item('11', 'Massage mẹ sau sinh', { parentId: '1', description: 'Thư giãn tại nhà' }),
  item('20', 'Dọn nhà theo giờ', { parentId: '2' }),
  item('21', 'Giặt sofa', { parentId: '2', active: false }),
  item('2', 'Vệ sinh'),
]

describe('buildSearchResults', () => {
  it('chỉ lấy dịch vụ con đang hoạt động, gắn tên danh mục, xếp A → Z', () => {
    const r = buildSearchResults(services, categories, '', 'default')
    expect(r.map((x) => x.id)).toEqual(['20', '11', '10'])
    expect(r.find((x) => x.id === '20')?.categoryName).toBe('Vệ sinh')
  })
  it('tìm không phân biệt dấu theo tên, mô tả và tên danh mục', () => {
    expect(buildSearchResults(services, categories, 'tam be', 'default').map((x) => x.id)).toEqual(['10'])
    expect(buildSearchResults(services, categories, 'thu gian', 'default').map((x) => x.id)).toEqual(['11'])
    expect(buildSearchResults(services, categories, 've sinh', 'default').map((x) => x.id)).toEqual(['20'])
  })
  it('xếp Z → A', () => {
    expect(buildSearchResults(services, categories, '', 'nameDesc').map((x) => x.id)).toEqual(['10', '11', '20'])
  })
  it('danh mục chưa tải thì tên danh mục rỗng', () => {
    expect(buildSearchResults(services, [], '', 'nameAsc')[0]?.categoryName).toBe('')
  })
})
