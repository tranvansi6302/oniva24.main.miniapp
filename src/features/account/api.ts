import { authMeta } from '@/core/auth/auth-meta'
import { callRpc } from '@/core/grpc/result'
import { accountCommandTransport } from '@/core/grpc/transport'
import { i32, str } from '@/core/grpc/wrappers'
import { UserAccountCommandClient } from '@/protos/user_account_command.client'
import { normalizeVnPhone } from '@/features/account/contact'
import type { AvatarDraft, ChangeEmailBody, ProfileDraft, UpdateUserBody } from '@/features/account/types'
import type { UserProfile } from '@/shared/user/types'

const client = () => new UserAccountCommandClient(accountCommandTransport())

const pad = (n: number) => String(n).padStart(2, '0')

/** ms → YYYY-MM-DD theo giờ máy (giá trị của DateField); rỗng khi chưa có. */
export const toDateInput = (ms?: number) => {
  if (ms === undefined) return ''
  const d = new Date(ms)
  return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** YYYY-MM-DD → giây Unix lúc 0h giờ máy (backend lưu DateOfBirth dạng giây). */
export const toUnixSeconds = (date: string) => Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000)

/** Form hồ sơ điền sẵn theo hồ sơ hiện tại. `provinceId` tra từ phường (hồ sơ chỉ lưu phường). */
export const toProfileDraft = (u: UserProfile, provinceId = ''): ProfileDraft => ({
  lastName: u.lastName,
  firstName: u.firstName,
  gender: u.gender === 0 || u.gender === 1 ? String(u.gender) : '',
  birthDate: toDateInput(u.birthDate),
  idCard: u.idCard,
  provinceId: u.wardId ? provinceId : '',
  wardId: u.wardId ?? '',
  address: u.address,
})

/** Bỏ tiền tố `data:image/...;base64,` của ảnh vừa chọn; URL cũ giữ nguyên. */
const toImg = (src: string) => {
  const i = src.indexOf('base64,')
  return i === -1 ? src : src.slice(i + 7)
}

/**
 * Body cập nhật hồ sơ: chỉ các field khác bản gốc (giống v1 chỉ gửi field "dirty"). Không có gì đổi → null.
 * Đổi tỉnh mà chưa chọn lại phường thì không gửi WardId.
 */
export const toProfileBody = (id: string, draft: ProfileDraft, original: ProfileDraft, avatar: AvatarDraft): UpdateUserBody | null => {
  const body: UpdateUserBody = { Id: Number(id) }
  const changed = (k: keyof ProfileDraft) => draft[k].trim() !== original[k].trim()
  if (changed('firstName')) body.FirstName = draft.firstName.trim()
  if (changed('lastName')) body.LastName = draft.lastName.trim()
  if (changed('idCard')) body.IdCard = draft.idCard.trim()
  if (changed('address')) body.Address = draft.address.trim()
  if (changed('wardId') && draft.wardId) body.WardId = Number(draft.wardId)
  if (changed('gender') && draft.gender) body.Gender = Number(draft.gender)
  if (changed('birthDate') && draft.birthDate) body.DateOfBirth = toUnixSeconds(draft.birthDate)
  if (avatar.changed) body.Img = toImg(avatar.src)
  return Object.keys(body).length > 1 ? body : null
}

/** Body đổi email: thiếu mã = xin gửi mã; đủ hai mã = xác nhận. */
export const toEmailChangeBody = (userId: string, email: string, otp?: string, newOtp?: string): ChangeEmailBody => ({
  Id: Number(userId),
  Email: email.trim(),
  ...(otp ? { OTP: otp } : {}),
  ...(newOtp ? { NewOTP: newOtp } : {}),
})

/** Body đổi số điện thoại (qua cập nhật thông tin): thiếu mã = xin gửi mã; có mã = xác nhận. */
export const toPhoneChangeBody = (userId: string, tel: string, otp?: string): UpdateUserBody => ({
  Id: Number(userId),
  NewTel: normalizeVnPhone(tel),
  ...(otp ? { OTP: otp } : {}),
})

/** gRPC UserAccount.UserAccountCommand/UpdateUserInformation — cập nhật hồ sơ (chỉ các field có đổi). */
export const updateProfile = (body: UpdateUserBody) =>
  callRpc(
    client().updateUserInformation(
      {
        id: i32(body.Id),
        firstName: str(body.FirstName),
        lastName: str(body.LastName),
        gender: i32(body.Gender),
        dateOfBirth: i32(body.DateOfBirth),
        img: str(body.Img),
        idCard: str(body.IdCard),
        address: str(body.Address),
        wardId: i32(body.WardId),
        newTel: str(body.NewTel),
        oTP: str(body.OTP),
      },
      { meta: authMeta() },
    ),
  )

/** gRPC UserAccount.UserAccountCommand/ChangePassword */
export const changePassword = (userId: string, oldPassword: string, newPassword: string) =>
  callRpc(client().changePassword({ id: i32(userId), oldPassword: str(oldPassword), newPassword: str(newPassword) }, { meta: authMeta() }))

/** gRPC UserAccount.UserAccountCommand/UpdateUserInformation — đổi email (chưa kèm mã: gửi OTP tới 2 email). */
export const requestEmailChange = (userId: string, email: string) =>
  callRpc(client().updateUserInformation({ id: i32(userId), newEmail: str(email.trim()) }, { meta: authMeta() }))

/** gRPC UserAccount.UserAccountCommand/UpdateUserInformation — xác nhận đổi email (kèm OTP hiện tại + NewOTP). */
export const confirmEmailChange = (userId: string, email: string, otp: string, newOtp: string) =>
  callRpc(client().updateUserInformation({ id: i32(userId), newEmail: str(email.trim()), oTP: str(otp), newOTP: str(newOtp) }, { meta: authMeta() }))

/** gRPC UserAccount.UserAccountCommand/UpdateUserInformation — xin mã đổi số điện thoại. */
export const requestPhoneChange = (userId: string, tel: string) =>
  callRpc(client().updateUserInformation({ id: i32(userId), newTel: str(normalizeVnPhone(tel)) }, { meta: authMeta() }))

/** gRPC UserAccount.UserAccountCommand/UpdateUserInformation — xác nhận đổi số điện thoại. */
export const confirmPhoneChange = (userId: string, tel: string, otp: string) =>
  callRpc(client().updateUserInformation({ id: i32(userId), newTel: str(normalizeVnPhone(tel)), oTP: str(otp) }, { meta: authMeta() }))

/** Key cache cho `getWard(id)` (@/shared/locations/api): tra tỉnh của phường trong hồ sơ. */
export const wardKey = (id: string) => `ward:${id}`

/** gRPC UserAccount.UserAccountCommand/DeleteUserAccount — xoá vĩnh viễn tài khoản. */
export const deleteAccount = (userId: string) => callRpc(client().deleteUserAccount({ id: i32(userId) }, { meta: authMeta() }))
