/** Lịch đặt mới lưu trên máy (chưa có API đặt lịch) luôn chờ xác nhận; các trạng thái khác chỉ có ở lịch mẫu. */
export type LocalBookingStatus = 'pending' | 'confirmed' | 'done' | 'cancelled'

/** Loại đơn: quyết định chữ ở Hoạt động, Thông báo, màn gửi xong. */
export type OrderKind = 'service' | 'ride' | 'delivery' | 'food' | 'ocop' | 'stay' | 'job' | 'ads' | 'post'

export type LocalBooking = {
  /** Bản lưu cũ không có: đoán bằng `orderKind`. */
  kind?: OrderKind
  /** "HB" + 8 số. */
  id: string
  serviceId?: string
  serviceName: string
  serviceImage?: string
  /** Tên icon thay ảnh khi yêu cầu không có ảnh (đặt xe, đặt món…). */
  icon?: string
  customerName: string
  phone: string
  address: string
  /** yyyy-MM-dd */
  date: string
  /** HH:mm */
  timeSlot: string
  conditionNote: string
  specialRequest: string
  /** Mã ưu đãi áp cho lịch. */
  offerCode?: string
  status: LocalBookingStatus
  /** ms */
  createdAt: number
}

export type LocalBookingInput = Omit<LocalBooking, 'id' | 'status' | 'createdAt'>
