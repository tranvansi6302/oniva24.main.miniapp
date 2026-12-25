import { img } from '@/core/assets/image-map'
import { Show } from 'solid-js'
import { useStack } from 'oniva-design'
import { prefetchQuery } from 'oniva-kit/cache/query'
import { formatDate } from 'oniva-kit/utils/date'
import Img from '@/shared/ui/Img'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import { getNewsPost, newsPostKey } from '@/shared/news/api'
import type { NewsPost } from '@/shared/news/types'

const defaultNews = img('COMMON_NEWS_DEFAULT_COVER_M')
import '@/features/news/news.css'

/** Một dòng bài viết trong danh sách tin: ảnh bên trái, tiêu đề + danh mục + ngày bên phải. Bấm mở chi tiết. */
export default function NewsRow(p: { post: NewsPost }) {
  const link = useStack().link(() => routes.newsDetail(p.post.id))
  return (
    <button
      type="button"
      class="news-row"
      onPointerDown={() => {
        prefetchQuery(newsPostKey(p.post.id), () => getNewsPost(p.post.id))
        link.onPressStart()
      }}
      onClick={link.onClick}
    >
      <Img src={p.post.thumbnail} class="news-row-img" fallback={<img class="news-row-img" src={defaultNews} alt="" loading="lazy" draggable={false} />} />
      <span class="news-row-body">
        <span class="news-row-title">{p.post.title}</span>
        <span class="news-row-meta">
          <span class="news-row-cat">{p.post.categoryName || t('NEWS_DEFAULT_CATEGORY_M')}</span>
          <Show when={p.post.publishedAt}>
            <span>{formatDate(p.post.publishedAt)}</span>
          </Show>
        </span>
      </span>
    </button>
  )
}
