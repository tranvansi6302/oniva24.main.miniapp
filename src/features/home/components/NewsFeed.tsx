import { img } from '@/core/assets/image-map'
import { For, Show } from 'solid-js'
import { useStack } from 'oniva-design'
import { createQuery, prefetchQuery } from 'oniva-kit/cache/query'
import { formatDate } from 'oniva-kit/utils/date'
import Img from '@/shared/ui/Img'
import Skeleton from '@/shared/ui/Skeleton'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import { getNewsPost, newsPostKey } from '@/shared/news/api'
import type { NewsPost } from '@/shared/news/types'
import { homeNewsKey, listHomeNews } from '@/features/home/api'

const defaultNews = img('COMMON_NEWS_DEFAULT_COVER_M')

/** Số bài hiện ở trang chủ; còn lại xem ở màn Tin tức. */
const HOME_NEWS_SHOWN = 3

function NewsItem(p: { post: NewsPost }) {
  const link = useStack().link(() => routes.newsDetail(p.post.id))
  return (
    <button
      type="button"
      class="home-news"
      onPointerDown={() => {
        prefetchQuery(newsPostKey(p.post.id), () => getNewsPost(p.post.id))
        link.onPressStart()
      }}
      onClick={link.onClick}
    >
      <Img
        src={p.post.thumbnail || defaultNews}
        alt=""
        class="home-news-img"
        fallback={<img class="home-news-img" src={defaultNews} alt="" draggable={false} />}
      />
      <span class="home-news-body">
        <span class="home-hs-name">{p.post.title}</span>
        <span class="home-news-meta">
          <span class="home-badge is-amber">{p.post.categoryName || t('NEWS_DEFAULT_CATEGORY_M')}</span>
          <Show when={p.post.publishedAt}>
            <span class="home-news-date">{formatDate(p.post.publishedAt)}</span>
          </Show>
        </span>
      </span>
    </button>
  )
}

/** Tin tức: vài bài mới nhất, ảnh trái / tiêu đề + danh mục + ngày phải. Lỗi tải hoặc chưa có bài thì để trống. */
export default function NewsFeed() {
  const news = createQuery(homeNewsKey, () => listHomeNews())
  return (
    <div class="home-news-list">
      <Show
        when={news.data()}
        fallback={
          <Show when={!news.error()}>
            <For each={[0, 1, 2]}>{() => <Skeleton class="home-news" height="72px" radius="var(--app-radius-md)" />}</For>
          </Show>
        }
      >
        {(posts) => <For each={posts().slice(0, HOME_NEWS_SHOWN)}>{(post) => <NewsItem post={post} />}</For>}
      </Show>
    </div>
  )
}
