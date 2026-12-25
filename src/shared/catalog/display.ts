/** Rút gọn tên danh mục cho ô 4 cột (tránh dấu ba chấm): cắt ở khoảng trắng gần nhất, hoặc lấy 2 từ đầu. */
export const shortenCategoryName = (name: string, max = 14): string => {
  const trimmed = name.trim()
  if (trimmed.length <= max) return trimmed
  const cut = trimmed.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  if (lastSpace > 5) return cut.slice(0, lastSpace)
  const firstTwo = trimmed.split(/\s+/).slice(0, 2).join(' ')
  return firstTwo.length <= max ? firstTwo : cut.trim()
}
