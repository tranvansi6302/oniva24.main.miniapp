import type { ServiceCatalog } from '@/shared/catalog/types'

/**
 * TẠM ẨN dịch vụ y tế / dễ vi phạm chính sách khi gửi kiểm duyệt cửa hàng ứng dụng (chưa có giấy phép):
 * y tế, khám chữa, massage / trị liệu, chăm sóc người già, mẹ bầu / sau sinh, dinh dưỡng, xăm, tẩy trắng, đồ uống có cồn.
 * Muốn hiện lại: đặt `HIDE_MEDICAL` = false (hoặc bỏ lời gọi `withoutMedical` trong api.ts).
 */
const HIDE_MEDICAL = true

/** Mã danh mục bị ẩn của backend. */
const MEDICAL_CODES = ['HLTH_HOME', 'ELDER_CARE']
const MEDICAL_WORDS =
  /y tế|xét nghiệm|sức kh[oỏ]e|sức khoẻ|điều dưỡng|khám(?! phá)|chữa bệnh|bệnh|tiêm|bác sĩ|thuốc|massage|mát[- ]?xa|dưỡng sinh|trị liệu|người già|cao tuổi|mẹ bầu|sau sinh|dinh dưỡng|trẻ đặc biệt|combo spa|xăm|tắm trắng|triệt lông|bartender|rượu|nhậu/i

/** Tên dịch vụ thuộc nhóm đang ẩn. */
export const isHiddenService = (name: string) => HIDE_MEDICAL && MEDICAL_WORDS.test(name)

const isMedical = (x: ServiceCatalog) => MEDICAL_CODES.includes(x.code) || MEDICAL_WORDS.test(x.name)

/** Bỏ danh mục / dịch vụ y tế (và dịch vụ con của danh mục y tế có trong danh sách). */
export const withoutMedical = (items: ServiceCatalog[]): ServiceCatalog[] => {
  if (!HIDE_MEDICAL) return items
  const hidden = new Set(items.filter(isMedical).map((x) => x.id))
  return items.filter((x) => !hidden.has(x.id) && !(x.parentId && hidden.has(x.parentId)))
}
