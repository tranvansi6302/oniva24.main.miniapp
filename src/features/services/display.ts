/** Chia danh sách thành các trang `size` phần tử. */
export const chunk = <T>(items: readonly T[], size: number): T[][] => {
  const pages: T[][] = []
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size))
  return pages
}

/** Phạm vi nhận đơn (km): một chữ số thập phân, bỏ ".0"; không hợp lệ thì "0". */
export const formatRadiusKm = (km: number): string => {
  if (!Number.isFinite(km) || km <= 0) return '0'
  const rounded = Math.round(km * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}
