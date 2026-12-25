import type { ImageKey } from '@/core/assets/image-map'
import type { ArtIcon } from '@/shared/ui/art-icons'

/** Đặt xe và giao hàng: loại xe, giá tạm tính (chưa có bản đồ / API giá). */
export type TripMode = 'ride' | 'delivery'

export type Vehicle = { id: string; icon: ArtIcon; image: ImageKey; nameKey: string; hintKey: string; base: number; perKm: number }

export const VEHICLES: Record<TripMode, Vehicle[]> = {
  ride: [
    {
      id: 'bike',
      icon: 'motorbike',
      image: 'MARKET_VEHICLE_ICON_BIKE_M',
      nameKey: 'MARKET_VEHICLE_BIKE_M',
      hintKey: 'MARKET_VEHICLE_BIKE_HINT_M',
      base: 13000,
      perKm: 4500,
    },
    {
      id: 'car',
      icon: 'car',
      image: 'MARKET_VEHICLE_ICON_CAR_M',
      nameKey: 'MARKET_VEHICLE_CAR_M',
      hintKey: 'MARKET_VEHICLE_CAR_HINT_M',
      base: 30000,
      perKm: 11000,
    },
  ],
  delivery: [
    {
      id: 'fast',
      icon: 'package',
      image: 'MARKET_VEHICLE_ICON_FAST_M',
      nameKey: 'MARKET_VEHICLE_FAST_M',
      hintKey: 'MARKET_VEHICLE_FAST_HINT_M',
      base: 16000,
      perKm: 4000,
    },
    {
      id: 'express',
      icon: 'zap',
      image: 'MARKET_VEHICLE_ICON_EXPRESS_M',
      nameKey: 'MARKET_VEHICLE_EXPRESS_M',
      hintKey: 'MARKET_VEHICLE_EXPRESS_HINT_M',
      base: 24000,
      perKm: 5000,
    },
  ],
}

/** Quãng đường giả định 2-9 km suy từ chuỗi điểm đến: cùng địa chỉ luôn ra cùng giá. */
export const estimateKm = (destination: string) => 2 + ([...destination.trim()].reduce((n, c) => n + c.charCodeAt(0), 0) % 8)

/** `base` là giá mở cửa đã gồm 2 km đầu. */
export const estimateFare = (vehicle: Vehicle, destination: string) => Math.round((vehicle.base + vehicle.perKm * (estimateKm(destination) - 2)) / 1000) * 1000
