import { img } from '@/core/assets/image-map'

const photo37 = img('HOME_FEATURED_SERVICE_37_M')
const photo49 = img('HOME_FEATURED_SERVICE_49_M')
const photo2 = img('HOME_FEATURED_SERVICE_2_M')
const photo22 = img('HOME_FEATURED_SERVICE_22_M')
const photo65 = img('HOME_FEATURED_SERVICE_65_M')
const photo74 = img('HOME_FEATURED_SERVICE_74_M')
// TẠM ẨN (kiểm duyệt cửa hàng): dịch vụ y tế

/** Dịch vụ nổi bật cố định (API chưa có cờ "nổi bật"). `id` là mã dịch vụ trên server, bấm vào mở chi tiết dịch vụ đó. */
export const FEATURED_SERVICES = [
  { id: '37', name: 'Dọn nhà theo giờ', categoryName: 'Vệ sinh & Tiện ích', tone: 'green', image: photo37 },
  { id: '49', name: 'Sửa máy lạnh', categoryName: 'Kỹ thuật & Điện nước', tone: 'blue', image: photo49 },
  { id: '2', name: 'Makeup & Hair', categoryName: 'Làm đẹp & Styling', tone: 'orange', image: photo2 },
  { id: '22', name: 'Tắm bé sơ sinh', categoryName: 'Mẹ & Bé', tone: 'amber', image: photo22 },
  // TẠM ẨN (kiểm duyệt cửa hàng): dịch vụ y tế, bỏ comment để hiện lại
  // { id: '31', name: 'Chăm sóc sức khỏe tại nhà', categoryName: 'Chăm sóc người già', tone: 'green', image: photo31 },
  // { id: '11', name: 'Xét nghiệm máu tại nhà', categoryName: 'Y tế & Xét nghiệm', tone: 'blue', image: photo11 },
  { id: '65', name: 'Tắm – spa thú cưng', categoryName: 'Dịch vụ thú cưng', tone: 'amber', image: photo65 },
  { id: '74', name: 'Giao hàng nội thành', categoryName: 'Vận chuyển & Logistics', tone: 'orange', image: photo74 },
]

/** Ảnh của dịch vụ nổi bật theo mã, để màn chi tiết hiện đúng ảnh trên card; dịch vụ khác trả undefined. */
export const featuredPhoto = (id: string): string | undefined => FEATURED_SERVICES.find((s) => s.id === id)?.image
