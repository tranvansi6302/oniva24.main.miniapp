import { createQuery } from 'oniva-kit/cache/query'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { getMyProfile, myProfileKey } from '@/shared/user/api'

/** Tên và ảnh của người đang viết bài / bình luận (khách: "Bạn", ảnh mặc định). Gọi lúc dựng component. */
export function useMe() {
  const profile = createQuery(
    () => !!session() && myProfileKey(),
    () => getMyProfile(),
  )
  return {
    name: () => (session() ? profile.data()?.fullName || session()?.user?.name : '') || t('COMMUNITY_ME_M'),
    avatar: () => (session() ? profile.data()?.avatar || session()?.user?.avatar : undefined),
  }
}
