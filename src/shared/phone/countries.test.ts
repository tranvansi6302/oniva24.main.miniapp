import { describe, expect, it } from 'vitest'
import { DEFAULT_COUNTRY, findCountry, toInternationalPhone } from '@/shared/phone/countries'

describe('countries', () => {
  it('mặc định là Việt Nam +84', () => {
    expect(DEFAULT_COUNTRY).toEqual({ code: 'VN', dial: '+84' })
  })
  it('mã lạ quay về mặc định', () => {
    expect(findCountry('XX').code).toBe('VN')
    expect(findCountry('SG').dial).toBe('+65')
  })
})

describe('toInternationalPhone', () => {
  it('bỏ số 0 đầu rồi thêm mã vùng', () => {
    expect(toInternationalPhone('+84', '0900 000 000')).toBe('+84900000000')
    expect(toInternationalPhone('+65', '81234567')).toBe('+6581234567')
  })
  it('không cộng mã vùng hai lần', () => {
    expect(toInternationalPhone('+84', '+84900000000')).toBe('+84900000000')
    expect(toInternationalPhone('+84', '84900000000')).toBe('+84900000000')
  })
})
