import { img } from '@/core/assets/image-map'
import { createSignal } from 'solid-js'
import Search from 'lucide-solid/icons/search'
import { createQuery } from 'oniva-kit/cache/query'
import { t } from '@/core/i18n/i18n'
import { session } from '@/core/auth/session'
import { getMyProfile, myProfileKey } from '@/shared/user/api'
import { useHomeNav } from '@/features/home/navigation'
import Avatar from '@/shared/ui/Avatar'
import MiniHeader from '@/shared/ui/MiniHeader'

const giftIcon = img('HOME_HEADER_GIFT_BUTTON_M')

/** Đầu trang chủ: nền hồng nhạt; hàng trên là ảnh + lời chào bên trái, nút quà (ưu đãi) bên phải; ô tìm kiếm rộng nằm ngay dưới; nội dung nền trắng bo góc trên đè lên đáy. */
export default function HomeHeader() {
  const [keyword, setKeyword] = createSignal('')
  const go = useHomeNav()
  const profile = createQuery(
    () => !!session() && myProfileKey(),
    () => getMyProfile(),
  )
  const name = () => (session() ? profile.data()?.fullName || session()?.user?.name || '' : '')
  const avatar = () => (session() ? profile.data()?.avatar || session()?.user?.avatar : undefined)
  return (
    <>
      <header class="home-h">
        <div class="home-h-row">
          <Avatar src={avatar()} size={40} />
          <div class="home-h-hello">
            <span class="home-h-hello-sub">{name() ? t('HOME_GREETING_M') : t('HOME_GUEST_HELLO_M')}</span>
            <span class="home-h-hello-name" classList={{ 'is-wish': !name() }}>
              {name() || t('HOME_GUEST_WISH_M')}
            </span>
          </div>
          <div class="home-h-actions">
            <button type="button" class="home-h-btn" aria-label={t('HOME_GROUP_PROMO_M')} onClick={() => go.offers()}>
              <img class="home-h-gift" src={giftIcon} alt="" draggable={false} />
            </button>
          </div>
        </div>
        <label class="home-h-search">
          <Search size={20} strokeWidth={1.75} />
          <input
            class="home-h-search-input"
            type="search"
            placeholder={t('HOME_SEARCH_SHORT_M')}
            value={keyword()}
            onInput={(e) => setKeyword(e.currentTarget.value)}
            onKeyDown={(e) => e.key === 'Enter' && go.search(keyword())}
            enterkeyhint="search"
          />
        </label>
      </header>
      <MiniHeader>
        <Avatar src={avatar()} size={32} />
        <div class="home-h-hello">
          <span class="home-h-hello-sub">{name() ? t('HOME_GREETING_M') : t('HOME_GUEST_HELLO_M')}</span>
          <span class="home-h-hello-name" classList={{ 'is-wish': !name() }}>
            {name() || t('HOME_GUEST_WISH_M')}
          </span>
        </div>
        <button type="button" class="home-h-btn" aria-label={t('HOME_GROUP_PROMO_M')} onClick={() => go.offers()}>
          <img class="home-h-gift" src={giftIcon} alt="" draggable={false} />
        </button>
      </MiniHeader>
    </>
  )
}
