import BookingFlow from '@/features/booking/components/BookingFlow'

/**
 * Đặt lịch dịch vụ (màn push, mở từ thanh tab, trang chủ hoặc chi tiết dịch vụ). `serviceId` có giá trị thì khoá đúng dịch vụ đó.
 * Khách làm được bước 1, bấm Tiếp tục mới đăng nhập. Chưa có API đặt lịch: lịch lưu trên máy (shared/bookings/local-bookings).
 */
export default function BookingFlowScreen(p: { serviceId?: string }) {
  return <BookingFlow serviceId={p.serviceId} />
}
