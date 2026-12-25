import { img } from '@/core/assets/image-map'
import type { Country } from '@/features/auth/types'

const vietnamFlag = img('AUTH_PHONE_FLAG_VIETNAM_M')

/** Mã vùng chọn được ở ô số điện thoại. Backend hiện chỉ nhận số Việt Nam; thêm nước khác thì thêm dòng vào đây. */
export const COUNTRIES: Country[] = [{ id: 'vn', dial: '+84', nameKey: 'AUTH_COUNTRY_VIETNAM_M', flag: vietnamFlag }]

/** Số chữ số của mã OTP. */
export const OTP_LENGTH = 6

/** Chờ bao nhiêu giây thì được gửi lại mã OTP. */
export const OTP_RESEND_SECONDS = 60
