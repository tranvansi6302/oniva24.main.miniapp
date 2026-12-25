import { createRoot, createSignal } from 'solid-js'

/** Địa điểm mẫu (chưa có bản đồ / định vị). Địa chỉ để giả (Ngõ A, Hẻm B…), không dùng địa chỉ thật. */
export type Place = { name: string; address: string; kind: 'home' | 'market' | 'station' }

export const SAVED_PLACES: Place[] = [{ name: 'Địa chỉ mặc định', address: 'Số 12, Ngõ A, Hẻm B', kind: 'home' }]

/** Nơi đã đi gần đây (lịch sử). */
export const NEARBY_PLACES: Place[] = [
  { name: 'Chợ', address: 'Ngõ C, Hẻm D', kind: 'market' },
  { name: 'Bến xe', address: 'Ngõ E, Hẻm F', kind: 'station' },
]

const [place, setPlace] = createRoot(() => createSignal<Place>(SAVED_PLACES[0]!))

/** Nơi nhận đồ ăn đang chọn (giữ trong phiên). */
export const deliveryPlace = place
export const setDeliveryPlace = setPlace
