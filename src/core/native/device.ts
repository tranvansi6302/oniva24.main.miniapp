import { callHostFn, isNative } from 'oniva-kit/native/host'

/** Gọi điện qua host; ngoài SuperApp mở `tel:`. Trả false khi host không gọi được (màn tự báo số để người dùng bấm tay). */
export const makePhoneCall = async (number: string): Promise<boolean> => {
  if (!isNative()) {
    window.location.href = `tel:${number}`
    return true
  }
  return (await callHostFn(['makePhoneCall'], { number, phoneNumber: number }, 5000)).ok
}

/**
 * Chia sẻ một màn của mini app qua host (`shareApp`: tiêu đề, mô tả, đường dẫn trong app).
 * Ngoài SuperApp dùng Web Share nếu trình duyệt có. Trả false khi không chia sẻ được.
 */
export const shareApp = async (p: { title: string; desc: string; path: string }): Promise<boolean> => {
  if (isNative()) return (await callHostFn(['shareApp'], p, 10_000)).ok
  if (typeof navigator.share !== 'function') return false
  try {
    await navigator.share({ title: p.title, text: p.desc, url: `${location.origin}${location.pathname}#${p.path}` })
    return true
  } catch {
    return false
  }
}
