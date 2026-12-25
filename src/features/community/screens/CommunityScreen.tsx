import { createSignal, For, Show } from 'solid-js'
import { useStack } from 'oniva-design'
import Search from 'lucide-solid/icons/search'
import X from 'lucide-solid/icons/x'
import { t } from '@/core/i18n/i18n'
import HeaderPattern from '@/features/community/components/HeaderPattern'
import PostCard from '@/shared/market/PostCard'
import { communityPosts } from '@/shared/market/posts'
import EmptyState from '@/shared/ui/EmptyState'
import IconButton from '@/shared/ui/IconButton'
import Icon from '@/shared/ui/Icon'
import MiniHeader from '@/shared/ui/MiniHeader'
import PageHeader from '@/shared/ui/PageHeader'
import '@/shared/ui/ScreenHeader.css'
import SearchInput from '@/shared/ui/SearchInput'
import '@/features/community/community.css'

/** Bảng tin cộng đồng: tiêu đề lớn, danh sách bài (chỉ xem, thích, bình luận, lưu; không có quyền đăng bài). */
export default function CommunityScreen() {
  const [searching, setSearching] = createSignal(false)
  const [keyword, setKeyword] = createSignal('')
  // gõ ở thanh gọn thì ô trên đầu trang không được giành con trỏ
  const [fromMini, setFromMini] = createSignal(false)
  const stack = useStack()
  // bài đã ẩn từ lần trước thì không hiện lại; bài vừa ẩn còn dòng Hoàn tác
  const gone = new Set(communityPosts.filter((p) => p.hidden).map((p) => p.id))
  const posts = () => {
    const word = keyword().trim().toLowerCase()
    return communityPosts.filter((p) => !gone.has(p.id) && (!word || `${p.author} ${p.text}`.toLowerCase().includes(word)))
  }

  const searchFromMini = (value: string) => {
    if (!searching()) {
      setFromMini(true)
      setSearching(true)
    }
    setKeyword(value)
  }
  const toggleSearch = () => {
    setFromMini(false)
    setSearching((v) => !v)
    setKeyword('')
  }

  return (
    <>
      <PageHeader
        big
        wave
        subtitle={t('COMMUNITY_SUB_M')}
        decor={<HeaderPattern />}
        onBack={() => stack.pop()}
        title={t('COMMUNITY_TAB_M')}
        right={
          <IconButton variant="fill" aria-label={t('COMMUNITY_SEARCH_M')} aria-expanded={searching()} onClick={toggleSearch}>
            <Show when={searching()} fallback={<Search size={18} />}>
              <X size={18} />
            </Show>
          </IconButton>
        }
      >
        <Show when={searching()}>
          <SearchInput round autofocus={!fromMini()} value={keyword()} onInput={setKeyword} placeholder={t('COMMUNITY_SEARCH_M')} />
        </Show>
      </PageHeader>
      <MiniHeader after={120}>
        <button type="button" class="app-screen-header-back" aria-label={t('COMMON_BACK_M')} onClick={() => stack.pop()}>
          <Icon name="chevron-left" size={22} color="currentColor" />
        </button>
        <div class="ui-mini-head-grow">
          <SearchInput value={keyword()} onInput={searchFromMini} placeholder={t('COMMUNITY_SEARCH_M')} />
        </div>
      </MiniHeader>
      <div class="community-feed">
        <Show when={posts().length} fallback={<EmptyState icon="search" title={t('COMMUNITY_EMPTY_M')} />}>
          <For each={posts()}>{(post) => <PostCard post={post} />}</For>
        </Show>
      </div>
    </>
  )
}
