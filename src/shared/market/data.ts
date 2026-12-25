import { img } from '@/core/assets/image-map'
import type { MarketItem, MarketKind } from '@/shared/market/types'
import type { ArtIcon } from '@/shared/ui/art-icons'

/**
 * DỮ LIỆU MẪU của các mảng (chưa có API). Tên, giá, số điện thoại đều là giả.
 * Có API thì thay file này bằng api.ts + hàm map.
 */
export const MARKET_ITEMS: MarketItem[] = [
  // ---- quảng cáo / rao vặt của đối tác ----
  {
    id: 'a1',
    kind: 'ads',
    cat: 'Sửa chữa',
    title: 'Sửa chữa điều hoà, giảm 20% tuần này',
    by: 'Điện lạnh Mát Rười Rượi',
    price: 'Từ 150.000đ',
    place: 'Quận 7, TP.HCM',
    image: img('MARKET_ADS_PHOTO_AIRCON_REPAIR_M'),
    icon: 'snowflake',
    desc: 'Nhận vệ sinh, bơm gas và sửa máy lạnh tại nhà. Có mặt trong ngày, báo giá trước khi làm.',
    facts: ['Đăng 2 giờ trước', 'Bảo hành 3 tháng'],
  },
  {
    id: 'a2',
    kind: 'ads',
    cat: 'Vận chuyển',
    title: 'Thuê xe tải nhỏ chuyển nhà trọn gói',
    by: 'Vận tải Bánh Lăn Bon Bon',
    price: 'Thỏa thuận',
    place: 'TP. Thủ Đức',
    image: img('MARKET_ADS_PHOTO_MOVING_TRUCK_M'),
    icon: 'truck',
    desc: 'Cho thuê xe tải 500kg đến 1,5 tấn kèm người bốc xếp. Chạy nội thành và đi tỉnh.',
    facts: ['Đăng hôm qua', 'Có hoá đơn'],
  },
  {
    id: 'a3',
    kind: 'ads',
    cat: 'Làm đẹp',
    title: 'Combo gội sấy tại nhà',
    by: 'Tiệm Gội Êm Ru',
    price: '199.000đ',
    amount: 199000,
    place: 'Quận Bình Thạnh',
    image: img('MARKET_ADS_PHOTO_HEAD_SPA_M'),
    icon: 'sparkles',
    desc: 'Gội, sấy và tạo kiểu tóc tại nhà. Thợ mang theo đầy đủ dụng cụ.',
    facts: ['Đăng 3 ngày trước', 'Đặt trước 2 giờ'],
  },
  // ---- giao đồ ăn ----
  {
    id: 'f1',
    image: img('MARKET_FOOD_PHOTO_BROKEN_RICE_M'),
    kind: 'food',
    cat: 'Cơm',
    title: 'Cơm tấm Sườn Vi Vu',
    by: 'Cơm tấm Sườn Vi Vu',
    price: 'Từ 35.000đ',
    place: '1,2 km',
    icon: 'utensils',
    rating: 4.8,
    desc: 'Cơm tấm sườn bì chả nướng than, canh theo ngày.',
    facts: ['Mở 06:00 - 21:00', 'Giao khoảng 20 phút'],
    menu: [
      { id: 'm1', name: 'Cơm sườn nướng', price: 35000, icon: 'drumstick' },
      { id: 'm2', name: 'Cơm sườn bì chả', price: 45000, icon: 'utensils' },
      { id: 'm3', name: 'Canh khổ qua', price: 15000, icon: 'soup' },
      { id: 'm4', name: 'Trà đá', price: 5000, icon: 'glass-water' },
    ],
  },
  {
    id: 'f2',
    image: img('MARKET_FOOD_PHOTO_BEEF_NOODLE_M'),
    kind: 'food',
    cat: 'Bún & Phở',
    title: 'Bún bò Mệ Tíu Tít',
    by: 'Bún bò Mệ Tíu Tít',
    price: 'Từ 40.000đ',
    place: '2,0 km',
    icon: 'soup',
    rating: 4.7,
    desc: 'Nước dùng hầm xương, chả cua nhà làm.',
    facts: ['Mở 06:00 - 14:00', 'Giao khoảng 25 phút'],
    menu: [
      { id: 'm1', name: 'Bún bò thường', price: 40000, icon: 'soup' },
      { id: 'm2', name: 'Bún bò đặc biệt', price: 55000, icon: 'soup' },
      { id: 'm3', name: 'Chả cua thêm', price: 15000, icon: 'fish' },
    ],
  },
  {
    id: 'f3',
    image: img('MARKET_FOOD_PHOTO_MILK_TEA_M'),
    kind: 'food',
    cat: 'Trà sữa',
    title: 'Trà sữa Mây Lơ Ngơ',
    by: 'Trà sữa Mây Lơ Ngơ',
    price: 'Từ 25.000đ',
    place: '0,8 km',
    icon: 'cup-soda',
    rating: 4.6,
    desc: 'Trà sữa, trà trái cây và cà phê pha mới.',
    facts: ['Mở 08:00 - 22:00', 'Giao khoảng 15 phút'],
    menu: [
      { id: 'm1', name: 'Trà sữa trân châu', price: 30000, icon: 'cup-soda' },
      { id: 'm2', name: 'Trà đào cam sả', price: 32000, icon: 'glass-water' },
      { id: 'm3', name: 'Cà phê sữa đá', price: 25000, icon: 'coffee' },
    ],
  },
  {
    id: 'f4',
    image: img('MARKET_FOOD_PHOTO_BANH_MI_M'),
    kind: 'food',
    cat: 'Bánh mì',
    title: 'Bánh mì Giòn Lách Tách',
    by: 'Bánh mì Giòn Lách Tách',
    price: 'Từ 20.000đ',
    place: '1,5 km',
    icon: 'sandwich',
    rating: 4.5,
    desc: 'Bánh mì nóng, pate nhà làm.',
    facts: ['Mở 05:30 - 20:00', 'Giao khoảng 15 phút'],
    menu: [
      { id: 'm1', name: 'Bánh mì thịt', price: 20000, icon: 'sandwich' },
      { id: 'm2', name: 'Bánh mì ốp la', price: 22000, icon: 'utensils' },
      { id: 'm3', name: 'Xíu mại chén', price: 30000, icon: 'soup' },
    ],
  },
  {
    id: 'f5',
    image: img('MARKET_FOOD_PHOTO_FRIED_CHICKEN_M'),
    kind: 'food',
    cat: 'Đồ ăn nhanh',
    title: 'Gà rán Cánh Lúc Lắc',
    by: 'Gà rán Cánh Lúc Lắc',
    price: 'Từ 25.000đ',
    place: '1,8 km',
    icon: 'hamburger',
    rating: 4.6,
    desc: 'Gà rán, burger và khoai tây nóng.',
    facts: ['Mở 09:00 - 22:00', 'Giao khoảng 20 phút'],
    menu: [
      { id: 'm1', name: 'Gà rán 1 miếng', price: 29000, icon: 'drumstick' },
      { id: 'm2', name: 'Burger bò', price: 39000, icon: 'hamburger' },
      { id: 'm3', name: 'Khoai tây chiên', price: 25000, icon: 'popcorn' },
    ],
  },
  {
    id: 'f6',
    image: img('MARKET_FOOD_PHOTO_COFFEE_M'),
    kind: 'food',
    cat: 'Cà phê',
    title: 'Cà phê Phin Thong Dong',
    by: 'Cà phê Phin Thong Dong',
    price: 'Từ 18.000đ',
    place: '0,6 km',
    icon: 'coffee',
    rating: 4.7,
    desc: 'Cà phê rang mộc pha phin.',
    facts: ['Mở 06:00 - 21:00', 'Giao khoảng 15 phút'],
    menu: [
      { id: 'm1', name: 'Cà phê đen', price: 18000, icon: 'coffee' },
      { id: 'm2', name: 'Bạc xỉu', price: 25000, icon: 'milk' },
    ],
  },
  {
    id: 'f7',
    image: img('MARKET_FOOD_PHOTO_PIZZA_M'),
    kind: 'food',
    cat: 'Pizza',
    title: 'Pizza Lò Củi Tí Tách',
    by: 'Pizza Lò Củi Tí Tách',
    price: 'Từ 89.000đ',
    place: '2,6 km',
    icon: 'pizza',
    rating: 4.5,
    desc: 'Pizza nướng lò, đế mỏng.',
    facts: ['Mở 10:00 - 22:00', 'Giao khoảng 30 phút'],
    menu: [
      { id: 'm1', name: 'Pizza phô mai', price: 89000, icon: 'pizza' },
      { id: 'm2', name: 'Pizza hải sản', price: 129000, icon: 'fish' },
    ],
  },
  {
    id: 'f8',
    image: img('MARKET_FOOD_PHOTO_GRILL_M'),
    kind: 'food',
    cat: 'Đồ nướng',
    title: 'Quán nướng Khói Lâng Lâng',
    by: 'Quán nướng Khói Lâng Lâng',
    price: 'Từ 45.000đ',
    place: '3,1 km',
    icon: 'drumstick',
    rating: 4.4,
    desc: 'Món nướng, lẩu mang về.',
    facts: ['Mở 15:00 - 23:00', 'Giao khoảng 35 phút'],
    menu: [
      { id: 'm1', name: 'Khô mực nướng', price: 95000, icon: 'fish' },
      { id: 'm2', name: 'Đậu hũ chiên giòn', price: 45000, icon: 'salad' },
    ],
  },
  {
    id: 'f9',
    image: img('MARKET_FOOD_PHOTO_VEGAN_M'),
    kind: 'food',
    cat: 'Món chay',
    title: 'Bếp chay Lá Thảnh Thơi',
    by: 'Bếp chay Lá Thảnh Thơi',
    price: 'Từ 30.000đ',
    place: '1,1 km',
    icon: 'salad',
    rating: 4.8,
    desc: 'Cơm, bún chay nấu mới mỗi ngày.',
    facts: ['Mở 06:30 - 20:00', 'Giao khoảng 20 phút'],
    menu: [
      { id: 'm1', name: 'Cơm chay thập cẩm', price: 30000, icon: 'utensils' },
      { id: 'm2', name: 'Bún riêu chay', price: 35000, icon: 'soup' },
    ],
  },
  {
    id: 'f10',
    image: img('MARKET_FOOD_PHOTO_STREET_SNACK_M'),
    kind: 'food',
    cat: 'Ăn vặt',
    title: 'Ăn vặt Xế Chiều Rộn Rã',
    by: 'Ăn vặt Xế Chiều Rộn Rã',
    price: 'Từ 15.000đ',
    place: '0,9 km',
    icon: 'cookie',
    rating: 4.6,
    desc: 'Cá viên, bánh tráng trộn.',
    facts: ['Mở 10:00 - 21:00', 'Giao khoảng 15 phút'],
    menu: [
      { id: 'm1', name: 'Cá viên chiên', price: 15000, icon: 'cookie' },
      { id: 'm2', name: 'Bánh tráng trộn', price: 20000, icon: 'salad' },
    ],
  },
  // ---- sản phẩm OCOP vùng miền ----
  {
    id: 'o1',
    image: img('MARKET_OCOP_PHOTO_COFFEE_M'),
    kind: 'ocop',
    cat: 'Đồ uống',
    title: 'Cà phê rang xay 500g',
    by: 'HTX Đồi Tí Tách',
    price: '135.000đ',
    amount: 135000,
    place: 'Đắk Lắk',
    icon: 'coffee',
    rating: 4.9,
    desc: 'Hạt Robusta rang mộc, xay theo đơn. Hương đậm, hậu ngọt.',
    facts: ['OCOP 4 sao', 'Hạn dùng 12 tháng'],
  },
  {
    id: 'o2',
    image: img('MARKET_OCOP_PHOTO_RICE_M'),
    kind: 'ocop',
    cat: 'Thực phẩm',
    title: 'Gạo thơm túi 5kg',
    by: 'Cơ sở Đồng Rì Rào',
    price: '195.000đ',
    amount: 195000,
    place: 'Sóc Trăng',
    icon: 'wheat',
    rating: 4.9,
    desc: 'Gạo thơm hạt dài, cơm dẻo mềm, thu hoạch theo vụ.',
    facts: ['OCOP 5 sao', 'Túi hút chân không'],
  },
  {
    id: 'o3',
    image: img('MARKET_OCOP_PHOTO_FISH_SAUCE_M'),
    kind: 'ocop',
    cat: 'Gia vị',
    title: 'Nước mắm cá cơm 40 độ đạm 500ml',
    by: 'Nhà thùng Sóng Lao Xao',
    price: '98.000đ',
    amount: 98000,
    place: 'Kiên Giang',
    icon: 'fish',
    rating: 4.8,
    desc: 'Ủ chượp cá cơm trong thùng gỗ, không chất bảo quản.',
    facts: ['OCOP 4 sao', 'Chai thuỷ tinh'],
  },
  {
    id: 'o4',
    image: img('MARKET_OCOP_PHOTO_HONEY_M'),
    kind: 'ocop',
    cat: 'Thực phẩm',
    title: 'Mật ong rừng 500ml',
    by: 'Tổ hợp tác Ong Vo Ve',
    price: '220.000đ',
    amount: 220000,
    place: 'Cà Mau',
    icon: 'droplet',
    rating: 4.8,
    desc: 'Mật hoa tràm khai thác bằng nghề gác kèo truyền thống.',
    facts: ['OCOP 4 sao', 'Hạn dùng 18 tháng'],
  },
  // ---- lưu trú ----
  {
    id: 's1',
    image: img('MARKET_STAY_PHOTO_HOMESTAY_M'),
    kind: 'stay',
    cat: 'Homestay',
    title: 'Homestay Dừa Thì Thầm',
    by: 'Nhà vườn Thì Thầm',
    price: '350.000đ / đêm',
    amount: 350000,
    place: 'Châu Thành, Bến Tre',
    icon: 'house',
    rating: 4.7,
    desc: 'Phòng riêng giữa vườn dừa, có xe đạp và bữa sáng miền Tây.',
    facts: ['Wifi', 'Bữa sáng', 'Nhận phòng 14:00'],
  },
  {
    id: 's2',
    image: img('MARKET_STAY_PHOTO_HOTEL_M'),
    kind: 'stay',
    cat: 'Khách sạn',
    title: 'Khách sạn Bến Lững Lờ',
    by: 'Du lịch Lững Lờ',
    price: '480.000đ / đêm',
    amount: 480000,
    place: 'TP. Mỹ Tho, Tiền Giang',
    icon: 'hotel',
    rating: 4.5,
    desc: 'Phòng đôi nhìn ra sông, gần chợ đêm và bến tàu du lịch.',
    facts: ['Máy lạnh', 'Chỗ đậu xe', 'Lễ tân 24/7'],
  },
  {
    id: 's3',
    image: img('MARKET_STAY_PHOTO_RESORT_M'),
    kind: 'stay',
    cat: 'Resort',
    title: 'Resort Thông Mơ Màng',
    by: 'Nghỉ dưỡng Mơ Màng',
    price: '1.250.000đ / đêm',
    amount: 1250000,
    place: 'Phường 3, Đà Lạt',
    icon: 'trees',
    rating: 4.8,
    desc: 'Bungalow giữa đồi thông, hồ bơi nước ấm và nhà hàng riêng.',
    facts: ['Hồ bơi', 'Bữa sáng', 'Đưa đón sân bay'],
  },
  // ---- việc làm ----
  {
    id: 'j1',
    image: img('MARKET_JOB_PHOTO_HOUSE_CLEANING_M'),
    kind: 'job',
    cat: 'Giúp việc',
    title: 'Cộng tác viên dọn nhà theo giờ',
    by: 'Tổ dọn nhà Bóng Loáng',
    price: '45.000 - 60.000đ / giờ',
    place: 'TP.HCM',
    icon: 'brush-cleaning',
    desc: 'Nhận ca linh hoạt theo khu vực gần nhà, được hướng dẫn trước khi làm.',
    facts: ['Bán thời gian', 'Từ 18 tuổi', 'Có điện thoại thông minh'],
  },
  {
    id: 'j2',
    image: img('MARKET_JOB_PHOTO_DELIVERY_RIDER_M'),
    kind: 'job',
    cat: 'Tài xế',
    title: 'Tài xế xe máy giao hàng',
    by: 'Giao hàng Chân Sáo',
    price: '8 - 12 triệu / tháng',
    place: 'Mỹ Tho, Tiền Giang',
    icon: 'motorbike',
    desc: 'Giao hàng nội thành, thưởng theo số đơn.',
    facts: ['Toàn thời gian', 'Có bằng A1', 'Có xe máy'],
  },
  {
    id: 'j3',
    image: img('MARKET_JOB_PHOTO_AIRCON_TECHNICIAN_M'),
    kind: 'job',
    cat: 'Kỹ thuật',
    title: 'Thợ điện lạnh lành nghề',
    by: 'Điện lạnh Mát Rười Rượi',
    price: '10 - 15 triệu / tháng',
    place: 'Quận 7, TP.HCM',
    icon: 'wrench',
    desc: 'Lắp đặt, bảo trì máy lạnh và máy giặt tại nhà khách.',
    facts: ['Toàn thời gian', '1 năm kinh nghiệm'],
  },
]

export const listMarket = (kind: MarketKind): MarketItem[] => MARKET_ITEMS.filter((x) => x.kind === kind)

export const findMarket = (id: string): MarketItem | undefined => MARKET_ITEMS.find((x) => x.id === id)

/** Các nhóm lọc có trong một mảng, theo thứ tự xuất hiện. */
export const marketCategories = (kind: MarketKind): string[] => [...new Set(listMarket(kind).map((x) => x.cat))]

/** Lọc theo nhóm (rỗng = tất cả) và từ khoá (không phân biệt hoa thường). */
export const filterMarket = (items: MarketItem[], cat: string, keyword: string): MarketItem[] => {
  const q = keyword.trim().toLocaleLowerCase('vi')
  return items.filter((x) => (!cat || x.cat === cat) && (!q || `${x.title} ${x.by} ${x.place}`.toLocaleLowerCase('vi').includes(q)))
}

/** Bộ lọc nhanh trên danh sách: sắp theo giá / đánh giá, hoặc lọc theo kiểu giá. Rỗng = giữ nguyên. */
export type QuickFilter = '' | 'low' | 'high' | 'rating' | 'priced' | 'deal' | 'hour' | 'month'

export const applyQuickFilter = (items: MarketItem[], filter: QuickFilter): MarketItem[] => {
  switch (filter) {
    case 'low':
      return [...items].sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0))
    case 'high':
      return [...items].sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0))
    case 'rating':
      return [...items].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    case 'priced':
      return items.filter((x) => /\d/.test(x.price))
    case 'deal':
      return items.filter((x) => !/\d/.test(x.price))
    case 'hour':
      return items.filter((x) => x.price.includes('/ giờ'))
    case 'month':
      return items.filter((x) => x.price.includes('/ tháng'))
    default:
      return items
  }
}

/** Mười loại món ở đầu màn Giao đồ ăn (tên trùng `cat` của quán). */
export const FOOD_CATEGORIES: { name: string; icon: ArtIcon }[] = [
  { name: 'Trà sữa', icon: 'cup-soda' },
  { name: 'Đồ ăn nhanh', icon: 'hamburger' },
  { name: 'Cơm', icon: 'utensils' },
  { name: 'Ăn vặt', icon: 'cookie' },
  { name: 'Bún & Phở', icon: 'soup' },
  { name: 'Cà phê', icon: 'coffee' },
  { name: 'Bánh mì', icon: 'sandwich' },
  { name: 'Pizza', icon: 'pizza' },
  { name: 'Đồ nướng', icon: 'drumstick' },
  { name: 'Món chay', icon: 'salad' },
]

/** Quán gần trước: `place` dạng "1,2 km". */
export const sortByDistance = (items: MarketItem[]): MarketItem[] =>
  [...items].sort((a, b) => parseFloat(a.place.replace(',', '.')) - parseFloat(b.place.replace(',', '.')))

/** Thời gian giao của quán, lấy từ dòng "Giao khoảng 20 phút". */
export const etaOf = (item: MarketItem): string => item.facts.map((f) => /\d+ phút/.exec(f)?.[0]).find(Boolean) ?? ''

export type FoodSort = 'near' | 'rating' | 'price'

/** Giá thấp nhất của quán, lấy từ "Từ 35.000đ". */
const priceOf = (item: MarketItem): number => Number(item.price.replace(/\D/g, ''))

export const sortFood = (items: MarketItem[], sort: FoodSort): MarketItem[] => {
  if (sort === 'near') return sortByDistance(items)
  return [...items].sort(sort === 'rating' ? (a, b) => (b.rating ?? 0) - (a.rating ?? 0) : (a, b) => priceOf(a) - priceOf(b))
}
