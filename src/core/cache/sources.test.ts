import { describe, expect, it } from 'vitest'
import { toLangs } from './lang-source'
import { fnv } from './sources'

describe('toLangs', () => {
  it('thu gọn, bỏ dòng tắt và dòng rỗng', () => {
    expect(
      toLangs([
        { id: 'DEMO_A', vn: ' Xin chào ', en: 'Hello', isActived: true, description: 'mô tả' },
        { id: 'DEMO_B', vn: 'Tắt', en: 'Off', isActived: false },
        { id: 'DEMO_C', vn: 'Chỉ tiếng Việt', en: null },
        { id: 'DEMO_D', vn: null, en: ' ' },
      ]),
    ).toEqual([
      { id: 'DEMO_A', vn: 'Xin chào', en: 'Hello' },
      { id: 'DEMO_C', vn: 'Chỉ tiếng Việt', en: '' },
    ])
  })
})

describe('fnv', () => {
  it('cùng chuỗi cùng hash, khác chuỗi khác hash', () => {
    expect(fnv('abc')).toBe(fnv('abc'))
    expect(fnv('abc')).not.toBe(fnv('abd'))
  })
})
