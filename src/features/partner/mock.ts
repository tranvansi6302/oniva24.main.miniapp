import { defineMocks, mockError } from 'oniva-kit/http/mock'
import type { PartnerAvailabilityRuleDto, PartnerProfileDetailDto, PartnerServiceItemDto } from '@/features/partner/types'

/** Dịch vụ con trong danh mục (Id 101–130, khớp mock danh mục của features/services). Giá 0 = "Liên hệ". */
const SERVICES: Record<number, [name: string, price: number]> = {
  101: ['Tắm bé sơ sinh tại nhà', 250000],
  102: ['Massage bé sơ sinh', 300000],
  103: ['Massage mẹ sau sinh', 450000],
  104: ['Gội đầu dưỡng sinh cho mẹ', 200000],
  105: ['Chăm sóc rốn cho bé', 150000],
  106: ['Xông hơi thảo dược sau sinh', 350000],
  107: ['Tư vấn dinh dưỡng mẹ và bé', 0],
  108: ['Chăm sóc mẹ bầu', 400000],
  109: ['Dọn dẹp nhà theo giờ', 180000],
  110: ['Tổng vệ sinh nhà cửa', 1200000],
  111: ['Vệ sinh máy lạnh', 250000],
  112: ['Giặt sofa, nệm, rèm', 600000],
  113: ['Vệ sinh máy giặt', 350000],
  114: ['Diệt côn trùng', 0],
  115: ['Sửa ống nước rò rỉ', 200000],
  116: ['Thông tắc bồn cầu', 300000],
  117: ['Lắp đặt thiết bị vệ sinh', 250000],
  118: ['Sửa điện dân dụng', 150000],
  119: ['Sửa máy bơm nước', 280000],
  120: ['Chống thấm nhà vệ sinh', 0],
  121: ['Giao hàng nội thành', 30000],
  122: ['Chuyển nhà trọn gói', 1500000],
  123: ['Giao đồ ăn, đi chợ hộ', 25000],
  124: ['Chở hàng bằng xe tải nhỏ', 350000],
  125: ['Nấu ăn gia đình', 220000],
  126: ['Trông trẻ theo giờ', 120000],
  127: ['Chăm sóc người già', 300000],
  128: ['Giặt ủi lấy tận nơi', 60000],
  129: ['Chăm sóc cây cảnh', 200000],
  130: ['Sửa chữa đồ gỗ', 0],
}

type PartnerSeed = {
  name: string
  ward: string
  province: string
  rating: number
  reviews: number
  radius: number
  distance: number
  years: number
  served: number
  bio: string
  services: number[]
  /** Dịch vụ còn chờ duyệt: chỉ thấy ở "tất cả dịch vụ" (WithAllService), màn chi tiết lọc bỏ. */
  pending?: number[]
  /** Giờ bắt đầu / kết thúc mỗi ngày; `split` = sáng và chiều khác giờ theo ngày. */
  hours: [start: string, end: string] | 'split'
}

const PARTNERS: Record<number, PartnerSeed> = {
  1: {
    name: 'Spa Mẹ và Bé A',
    ward: 'Phường Bến Nghé',
    province: 'TP. Hồ Chí Minh',
    rating: 4.9,
    reviews: 1286,
    radius: 15,
    distance: 2.4,
    years: 8,
    served: 3420,
    bio: 'Đội ngũ điều dưỡng, nữ hộ sinh giàu kinh nghiệm, chuyên chăm sóc mẹ sau sinh và bé sơ sinh tại nhà.',
    services: [101, 102, 103, 104, 105, 106],
    pending: [107],
    hours: ['07:00', '21:00'],
  },
  2: {
    name: 'Chị B',
    ward: 'Phường Dịch Vọng',
    province: 'Hà Nội',
    rating: 4.8,
    reviews: 532,
    radius: 10,
    distance: 5.1,
    years: 5,
    served: 980,
    bio: 'Nữ hộ sinh 5 năm kinh nghiệm tại bệnh viện phụ sản, nhận chăm sóc mẹ bầu và tắm bé tại nhà.',
    services: [101, 105, 108, 107],
    hours: 'split',
  },
  3: {
    name: 'Vệ sinh nhà C',
    ward: 'Phường Thảo Điền',
    province: 'TP. Hồ Chí Minh',
    rating: 4.7,
    reviews: 2104,
    radius: 25,
    distance: 7.8,
    years: 6,
    served: 5210,
    bio: 'Dịch vụ vệ sinh nhà cửa chuyên nghiệp, nhân viên được đào tạo bài bản, có bảo hiểm.',
    services: [109, 110, 112, 113, 114],
    pending: [111],
    hours: ['06:30', '20:00'],
  },
  4: {
    name: 'Điện lạnh D',
    ward: 'Phường Hải Châu I',
    province: 'Đà Nẵng',
    rating: 4.6,
    reviews: 389,
    radius: 20,
    distance: 3.2,
    years: 10,
    served: 2750,
    bio: 'Vệ sinh, bảo dưỡng máy lạnh, máy giặt tận nơi. Bảo hành 3 tháng mọi hạng mục.',
    services: [111, 113, 118],
    hours: ['08:00', '18:00'],
  },
  5: {
    name: 'Thợ nước E',
    ward: 'Phường Tân Định',
    province: 'TP. Hồ Chí Minh',
    rating: 4.5,
    reviews: 214,
    radius: 12,
    distance: 4.6,
    years: 12,
    served: 1830,
    bio: 'Sửa chữa điện nước, thông tắc, chống thấm. Có mặt sau 30 phút trong nội thành.',
    services: [115, 116, 117, 119, 120],
    hours: ['07:30', '19:30'],
  },
  6: {
    name: 'Giao hàng F',
    ward: 'Phường Láng Hạ',
    province: 'Hà Nội',
    rating: 4.4,
    reviews: 3120,
    radius: 30,
    distance: 1.9,
    years: 4,
    served: 15400,
    bio: 'Giao hàng, chuyển nhà, đi chợ hộ nhanh chóng trong ngày.',
    services: [121, 122, 123, 124],
    hours: ['06:00', '22:00'],
  },
  7: {
    name: 'Anh G',
    ward: 'Phường Ninh Kiều',
    province: 'Cần Thơ',
    rating: 4.2,
    reviews: 47,
    radius: 8,
    distance: 6.3,
    years: 3,
    served: 160,
    bio: '',
    services: [115, 118, 130],
    hours: 'split',
  },
  8: {
    name: 'Bếp nhà H',
    ward: 'Phường Phạm Ngũ Lão',
    province: 'TP. Hồ Chí Minh',
    rating: 4.9,
    reviews: 678,
    radius: 6,
    distance: 0.8,
    years: 7,
    served: 2140,
    bio: 'Nấu ăn gia đình, trông trẻ và giúp việc theo giờ. Món Bắc, Trung, Nam đều nấu được.',
    services: [125, 126, 109, 128],
    hours: ['09:00', '20:00'],
  },
  9: {
    name: 'Chăm sóc tại nhà I',
    ward: 'Phường Vĩnh Ninh',
    province: 'Thừa Thiên Huế',
    rating: 4.7,
    reviews: 152,
    radius: 18,
    distance: 9.4,
    years: 9,
    served: 640,
    bio: 'Điều dưỡng viên chăm sóc người già, người bệnh tại nhà và tại bệnh viện.',
    services: [127, 126, 103, 108, 104],
    pending: [107],
    hours: ['00:00', '23:59'],
  },
  10: {
    name: 'Cây cảnh K',
    ward: 'Phường Lê Lợi',
    province: 'Hải Phòng',
    rating: 0,
    reviews: 0,
    radius: 0,
    distance: 0,
    years: 0,
    served: 0,
    bio: 'Chăm sóc cây cảnh, sân vườn và sửa chữa đồ gỗ nội thất.',
    services: [129, 130, 112],
    hours: ['08:00', '17:00'],
  },
}

const service = (partnerId: number, serviceId: number, status: number, years: number): PartnerServiceItemDto => {
  const [name, price] = SERVICES[serviceId] ?? ['Dịch vụ', 0]
  return {
    Id: partnerId * 1000 + serviceId,
    ServiceId: serviceId,
    PartnerId: partnerId,
    SerName: name,
    SerIcon: '',
    PartnerServiceStatus: status,
    PartnerServiceYearsExp: years,
    Rating: Math.round((4 + ((serviceId * 7 + partnerId) % 10) / 10) * 10) / 10,
    PartnerServicePricing: price ? { SpPriceTotal: price, SpUnitId: 1 } : null,
  }
}

const rules = (id: number, hours: PartnerSeed['hours']): PartnerAvailabilityRuleDto[] =>
  [1, 2, 3, 4, 5, 6, 0].map((day) => {
    const [start, end] = hours === 'split' ? (day % 2 ? ['08:00', '12:00'] : ['13:30', '18:00']) : hours
    return { Id: id * 10 + day, PartnerId: id, PartnerAvailDay: day, PartnerAvailStart: start, PartnerAvailEnd: end, IsActived: 1 }
  })

const detail = (id: number, withPending: boolean): PartnerProfileDetailDto | null => {
  const s = PARTNERS[id]
  if (!s) return null
  const services = [...s.services.map((x) => service(id, x, 1, s.years)), ...(withPending ? (s.pending ?? []).map((x) => service(id, x, 0, s.years)) : [])]
  return {
    Id: id,
    UserId: 500 + id,
    PartnerCode: `DT${String(id).padStart(4, '0')}`,
    PartnerStatus: 1,
    PartnerIsAvailable: 1,
    PartnerName: s.name,
    Img: '',
    Avatar: '',
    Rating: s.rating,
    ReviewCount: s.reviews,
    Distance: s.distance,
    PartnerReceiveRadiusKm: s.radius,
    SerCount: s.services.length,
    ServedCount: s.served,
    ExperienceYears: s.years || null,
    PartnerBiography: s.bio,
    WebsiteLocalizationWard: { Id: id * 100, Name: s.ward, FullName: s.ward, ParentWard: { Id: id, Name: s.province, FullName: s.province } },
    PartnerServices: services,
    PartnerAvailabilityRules: rules(id, s.hours),
  }
}

export default defineMocks((m) => {
  m.get('/account/PartnerProfiles/:id/WithServiceFilter', ({ params }) => detail(Number(params.id), false) ?? mockError(404, 'Không tìm thấy đối tác'))
  m.get('/account/PartnerProfiles/:id/WithAllService', ({ params }) => detail(Number(params.id), true) ?? mockError(404, 'Không tìm thấy đối tác'))
})
