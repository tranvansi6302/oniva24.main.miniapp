import type { ArtIcon } from '@/shared/ui/art-icons'

/** Các mảng của hệ sinh thái có danh sách + chi tiết + gửi yêu cầu. */
export type MarketKind = 'ads' | 'food' | 'ocop' | 'stay' | 'job'

/** Món trong thực đơn của một quán. */
export type MenuDish = { id: string; name: string; price: number; icon: ArtIcon }

export type MarketItem = {
  id: string
  kind: MarketKind
  /** Nhóm lọc trong danh sách. */
  cat: string
  title: string
  /** Người đăng / quán / nhà sản xuất / nơi lưu trú / công ty. */
  by: string
  /** Chuỗi giá hiển thị. */
  price: string
  /** Đơn giá (đ) để tính tạm tính; không có thì là giá thoả thuận. */
  amount?: number
  place: string
  /** Ảnh; chưa có ảnh thật thì dùng `icon` trên nền màu. */
  image?: string
  icon: ArtIcon
  rating?: number
  desc: string
  /** Dòng thông tin thêm (giờ mở cửa, chứng nhận, tiện nghi, yêu cầu…). */
  facts: string[]
  menu?: MenuDish[]
}

export const MARKET_KINDS: MarketKind[] = ['ads', 'food', 'ocop', 'stay', 'job']
export const isMarketKind = (v: string): v is MarketKind => (MARKET_KINDS as string[]).includes(v)
