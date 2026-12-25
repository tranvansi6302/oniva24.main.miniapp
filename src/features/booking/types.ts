/** Dịch vụ chọn để đặt lịch. `image` rỗng = dùng ảnh mặc định. */
export type BookingService = {
  id: string
  name: string
  description: string
  image: string
}

/** Dịch vụ con gom theo danh mục gốc. */
export type ServiceGroup = {
  id: string
  name: string
  items: BookingService[]
}

/** 1 = dịch vụ & tình trạng, 2 = liên hệ, địa chỉ & giờ, 3 = xác nhận. */
export type BookingStep = 1 | 2 | 3
