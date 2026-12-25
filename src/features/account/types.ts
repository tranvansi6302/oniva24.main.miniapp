/**
 * Body cập nhật tài khoản (UpdateUserInformation), đúng dạng backend: chỉ gửi field có đổi.
 * `DateOfBirth`: giây Unix. `Img`: base64 (không kèm tiền tố data:), '' = xoá ảnh.
 * `NewTel` không kèm `OTP`: gửi mã về email hiện tại; kèm `OTP`: đổi số.
 */
export type UpdateUserBody = {
  Id: number
  FirstName?: string
  LastName?: string
  Gender?: number
  DateOfBirth?: number
  Img?: string
  IdCard?: string
  Address?: string
  WardId?: number
  NewTel?: string
  OTP?: string
}

/** Body đổi mật khẩu (ChangePassword). */
export type ChangePasswordBody = { Id: number; OldPassword: string; NewPassword: string }

/** Body đổi email: không kèm mã = gửi mã tới email hiện tại (`OTP`) và email mới (`NewOTP`); đủ hai mã = đổi email. */
export type ChangeEmailBody = { Id: number; Email: string; OTP?: string; NewOTP?: string }

/** Dữ liệu form hồ sơ. `birthDate` YYYY-MM-DD (rỗng = chưa khai báo); `gender` '' | '0' (nam) | '1' (nữ). */
export type ProfileDraft = {
  lastName: string
  firstName: string
  gender: string
  birthDate: string
  idCard: string
  provinceId: string
  wardId: string
  address: string
}

/** Ảnh đại diện trên form: URL đang có hoặc data URL vừa chọn; `changed` = phải gửi lên khi lưu. */
export type AvatarDraft = { src: string; changed: boolean }

export type PasswordDraft = { oldPassword: string; newPassword: string; confirmPassword: string }
