/** Quốc gia cho ô chọn mã vùng điện thoại. `code` là mã ISO 3166-1 alpha-2, cũng là khoá của CountryFlag và bản dịch `COUNTRY_<code>_M`. */
export type Country = { code: string; dial: string }

export const COUNTRIES: readonly Country[] = [
  { code: 'VN', dial: '+84' },
  { code: 'LA', dial: '+856' },
  { code: 'KH', dial: '+855' },
  { code: 'TH', dial: '+66' },
  { code: 'SG', dial: '+65' },
  { code: 'US', dial: '+1' },
  { code: 'JP', dial: '+81' },
  { code: 'KR', dial: '+82' },
]

/** Mặc định: Việt Nam +84. */
export const DEFAULT_COUNTRY: Country = COUNTRIES[0]!

export const findCountry = (code: string): Country => COUNTRIES.find((c) => c.code === code) ?? DEFAULT_COUNTRY

/**
 * Số quốc tế gửi lên API: mã vùng + số quốc gia, đã bỏ số 0 đầu (0900000000 + "+84" → +84900000000).
 * Người dùng gõ sẵn cả mã vùng (+84900000000, hoặc 84900000000 với Việt Nam) thì không cộng thêm lần nữa.
 */
export const toInternationalPhone = (dial: string, input: string): string => {
  const digits = input.replace(/\D/g, '')
  const dialDigits = dial.replace(/\D/g, '')
  const typedDial = input.trim().startsWith('+') || (dialDigits === '84' && /^84\d{9}$/.test(digits))
  const national = (typedDial && digits.startsWith(dialDigits) ? digits.slice(dialDigits.length) : digits).replace(/^0+/, '')
  return `${dial}${national}`
}
