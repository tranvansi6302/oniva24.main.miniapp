/** Số điện thoại Việt Nam chỉ còn chữ số, đầu 84 (có / không dấu +) đổi về 0. */
export const normalizeVnPhone = (raw: string) => {
  const digits = (raw || '').replace(/\D/g, '')
  return digits.startsWith('84') && digits.length >= 11 ? `0${digits.slice(2)}` : digits
}

/** Số di động: 0 + 9 hoặc 10 chữ số. */
export const isVnMobile = (phone: string) => /^0\d{9,10}$/.test(phone)

/** Che bớt phần tên của email: "nguyenvana@gmail.com" → "nguyenva**na@gmail.com". */
export const maskEmail = (email: string) => {
  const at = email.indexOf('@')
  if (at <= 0) return email
  const name = email.slice(0, at)
  const domain = email.slice(at)
  if (name.length <= 2) return `${name[0] ?? ''}**${domain}`
  return `${name.slice(0, -2)}**${name.slice(-2)}${domain}`
}
