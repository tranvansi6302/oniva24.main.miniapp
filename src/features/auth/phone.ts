/** Số điện thoại Việt Nam chỉ còn chữ số, đầu 84 (có / không dấu +) đổi về 0. */
export const normalizeVnPhone = (raw: string) => {
  const digits = (raw || '').replace(/\D/g, '')
  return digits.startsWith('84') && digits.length >= 11 ? `0${digits.slice(2)}` : digits
}

/** Số di động: 0 + 9 hoặc 10 chữ số. Người dùng hay gõ không có số 0 đầu (ô đã có +84), nên thiếu 0 thì tự thêm. */
export const toVnMobile = (raw: string) => {
  const tel = normalizeVnPhone(raw)
  return tel && !tel.startsWith('0') ? `0${tel}` : tel
}

export const isVnMobile = (phone: string) => /^0\d{9,10}$/.test(phone)
