import { authMeta } from '@/core/auth/auth-meta'
import { callRpc } from '@/core/grpc/result'
import { accountCommandTransport, accountsQueryTransport } from '@/core/grpc/transport'
import { bool, i32, paging, str } from '@/core/grpc/wrappers'
import { itemsOf, type PagedDto } from '@/core/http/backend-paged'
import { UserAddressCommandClient } from '@/protos/user_address_command.client'
import { UserAddressQueryClient } from '@/protos/user_address_query.client'
import type { UserAddress, UserAddressDto, UserAddressInput } from '@/shared/addresses/types'

const queryClient = () => new UserAddressQueryClient(accountsQueryTransport())
const commandClient = () => new UserAddressCommandClient(accountCommandTransport())

const text = (v: string | null | undefined) => v?.trim() ?? ''

/** Ghép các phần địa chỉ, bỏ phần rỗng và phần lặp lại. */
export const joinAddress = (parts: (string | undefined)[]) =>
  parts
    .map((x) => x?.trim() ?? '')
    .filter((x, i, all) => x && all.indexOf(x) === i)
    .join(', ')

export const toUserAddress = (d: UserAddressDto): UserAddress => {
  const ward = d.WebsiteLocalizationWard
  const wardName = text(ward?.FullName) || text(ward?.Name)
  const provinceName = text(ward?.ParentWard?.FullName) || text(ward?.ParentWard?.Name)
  const detail = text(d.AdrDetail)
  return {
    id: String(d.Id),
    name: text(d.AdrName),
    note: text(d.AdrDescription),
    detail,
    wardId: d.WardId || ward?.Id ? String(d.WardId || ward?.Id) : undefined,
    wardName,
    provinceId: ward?.ParentWard?.Id ? String(ward.ParentWard.Id) : ward?.WardPid ? String(ward.WardPid) : undefined,
    provinceName,
    fullText: joinAddress([detail, wardName, provinceName]),
    latitude: d.AdrLatitude || undefined,
    longitude: d.AdrLongitude || undefined,
    isDefault: !!d.AdrDefault,
  }
}

/** gRPC UserAddress.UserAddressQuery/GetAllUserAddresses — địa chỉ mặc định đứng đầu. */
export const listMyAddresses = async (userId: string, signal?: AbortSignal): Promise<UserAddress[]> =>
  itemsOf(
    await callRpc<PagedDto<UserAddressDto>>(
      queryClient().getAllUserAddresses(
        {
          pagingOption: paging({ page: 1, pageSize: 100 }),
          userId: i32(userId),
          isActived: bool(true),
        },
        { meta: authMeta(), abort: signal },
      ),
    ),
  )
    .filter((d) => d.IsActived !== false)
    .map(toUserAddress)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))

export const myAddressesKey = (userId: string) => `addresses:${userId}`

const toAddressFields = (userId: string, x: UserAddressInput) => ({
  userId: i32(userId),
  adrName: str(x.name.trim()),
  adrDescription: str(x.note.trim()),
  adrDetail: str(x.detail.trim()),
  adrLatitude: { value: x.latitude ?? 0 },
  adrLongitude: { value: x.longitude ?? 0 },
  adrDefault: bool(x.isDefault),
  wardId: i32(x.wardId),
  isActived: bool(true),
})

/** gRPC UserAddress.UserAddressCommand/CreateUserAddress */
export const createAddress = (userId: string, x: UserAddressInput) =>
  callRpc(commandClient().createUserAddress(toAddressFields(userId, x), { meta: authMeta() }))

/** gRPC UserAddress.UserAddressCommand/UpdateUserAddress */
export const updateAddress = (userId: string, id: string, x: UserAddressInput) =>
  callRpc(commandClient().updateUserAddress({ id: i32(id), ...toAddressFields(userId, x) }, { meta: authMeta() }))

/** gRPC UserAddress.UserAddressCommand/DeleteUserAddress */
export const deleteAddress = (id: string) => callRpc(commandClient().deleteUserAddress({ id: i32(id) }, { meta: authMeta() }))
