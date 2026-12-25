import { authMeta } from '@/core/auth/auth-meta'
import { accessToken } from '@/core/auth/session'
import { callRpc } from '@/core/grpc/result'
import { accountsQueryTransport } from '@/core/grpc/transport'
import { str } from '@/core/grpc/wrappers'
import { UserAccountQueryClient } from '@/protos/user_account_query.client'
import type { Gender, UserAccountDto, UserProfile } from '@/shared/user/types'

const client = () => new UserAccountQueryClient(accountsQueryTransport())
const text = (v: string | null | undefined) => v?.trim() ?? ''

const toGender = (v: number | null | undefined): Gender | undefined => (v === 0 || v === 1 || v === 2 ? v : undefined)

/** Giây Unix (số hoặc chuỗi số) hoặc chuỗi ngày ISO → ms. */
const toBirthDate = (v: string | number | null | undefined): number | undefined => {
  if (v === null || v === undefined || v === '') return undefined
  const n = Number(v)
  if (Number.isFinite(n)) return n > 0 ? (n < 1e12 ? n * 1000 : n) : undefined
  const ms = Date.parse(String(v))
  return Number.isFinite(ms) ? ms : undefined
}

const toBalance = (v: number | string | null | undefined): number | undefined => {
  if (v === null || v === undefined || v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

export const toUserProfile = (d: UserAccountDto): UserProfile => {
  const firstName = text(d.FirstName)
  const lastName = text(d.LastName)
  return {
    id: String(d.Id),
    firstName,
    lastName,
    fullName: [lastName, firstName].filter(Boolean).join(' '),
    phone: text(d.Tel),
    email: text(d.Email),
    avatar: text(d.Img),
    gender: toGender(d.Gender),
    birthDate: toBirthDate(d.DateOfBirth),
    idCard: text(d.IdCard),
    address: text(d.Address),
    fullAddress: text(d.FullAddress) || text(d.Address),
    wardId: d.WardId ? String(d.WardId) : undefined,
    customerCode: text(d.NumCustomer),
    balance: toBalance(d.Balance) ?? toBalance(d.WalletBalance),
  }
}

/** gRPC UserAccount.UserAccountQuery/GetDetailUserAccountByToken — hồ sơ của người đang đăng nhập (theo token). */
export const getMyProfile = async (signal?: AbortSignal): Promise<UserProfile> =>
  toUserProfile(await callRpc<UserAccountDto>(client().getDetailUserAccountByToken({ token: str(accessToken()) }, { meta: authMeta(), abort: signal })))

export const myProfileKey = () => 'user:me'
