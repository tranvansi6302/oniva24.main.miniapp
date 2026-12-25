import { For, Show } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import PostCard from '@/shared/market/PostCard'
import { communityPosts } from '@/shared/market/posts'
import EmptyState from '@/shared/ui/EmptyState'
import '@/features/community/community.css'

/** Bài viết đã lưu (mở từ tab Tài khoản). */
export default function SavedPostsScreen() {
  // bài đã ẩn từ trước thì không hiện; bài vừa ẩn còn dòng Hoàn tác
  const gone = new Set(communityPosts.filter((p) => p.hidden).map((p) => p.id))
  const posts = () => communityPosts.filter((p) => p.saved && !gone.has(p.id))
  return (
    <div class="community-feed is-saved">
      <Show when={posts().length} fallback={<EmptyState icon="search" title={t('COMMUNITY_NO_SAVED_M')} />}>
        <For each={posts()}>{(post) => <PostCard post={post} />}</For>
      </Show>
    </div>
  )
}
