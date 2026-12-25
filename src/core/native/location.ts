import { callHostFn, isNative } from 'oniva-kit/native/host'

export type UserLocation = { latitude?: number; longitude?: number; address: string }

const num = (v: unknown) => {
  const n = Number(v)
  return v === null || v === undefined || v === '' || !Number.isFinite(n) ? undefined : n
}

/** Trình duyệt: toạ độ từ navigator.geolocation (không có địa chỉ chữ). */
const browserLocation = () =>
  new Promise<UserLocation | null>((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude, address: '' }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 15_000 },
    )
  })

/**
 * Vị trí hiện tại: SuperApp trả toạ độ + địa chỉ chữ (`getUserLocation`), ngoài SuperApp dùng định vị của trình duyệt.
 * `null`: người dùng từ chối quyền hoặc máy không định vị được.
 */
export const getUserLocation = async (): Promise<UserLocation | null> => {
  if (!isNative()) return browserLocation()
  // định vị GPS lần đầu có thể mất vài giây
  const { ok, data } = await callHostFn(['getUserLocation'], { enableHighAccuracy: true }, 20_000)
  if (!ok) return null
  return { latitude: num(data.latitude), longitude: num(data.longitude), address: typeof data.address === 'string' ? data.address.trim() : '' }
}
