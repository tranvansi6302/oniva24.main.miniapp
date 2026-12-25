import { img } from '@/core/assets/image-map'
import { Match, Show, Switch } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import { formatDate } from 'oniva-kit/utils/date'
import Button from '@/shared/ui/Button'
import EmptyState from '@/shared/ui/EmptyState'
import Img from '@/shared/ui/Img'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import Skeleton from '@/shared/ui/Skeleton'
import TextSkeleton from '@/shared/ui/TextSkeleton'
import { t } from '@/core/i18n/i18n'
import { getNewsPost, newsPostKey } from '@/shared/news/api'
import NewsBody from '@/features/news/components/NewsBody'

const defaultNews = img('COMMON_NEWS_DEFAULT_COVER_M')
import '@/shared/styles/screen.css'
import '@/features/news/news.css'

/** Chi tiết một bài viết: ảnh bìa (mặc định khi thiếu), danh mục, tiêu đề, ngày cập nhật, tóm tắt, nội dung HTML. */
export default function NewsDetailScreen(p: { id: string }) {
  const post = createQuery(
    () => newsPostKey(p.id),
    () => getNewsPost(p.id),
  )

  return (
    <PullToRefresh sources={[post]}>
      <div class="screen news-detail">
        <Switch
          fallback={
            <>
              <Skeleton class="news-skel-hero" height="200px" radius="var(--app-radius-xl)" />
              <Skeleton width="30%" height="22px" radius="var(--app-radius-full)" />
              <TextSkeleton blocks={1} />
            </>
          }
        >
          <Match when={post.error()}>
            <EmptyState
              icon="alert-triangle"
              title={t('NEWS_DETAIL_ERROR_M')}
              description={errorMessage(post.error(), t('NEWS_DETAIL_ERROR_M'))}
              action={
                <Button size="small" variant="tinted" onClick={() => post.refetch()}>
                  {t('COMMON_RETRY_M')}
                </Button>
              }
            />
          </Match>
          <Match when={post.data()}>
            {(d) => (
              <>
                <Img
                  eager
                  src={d().thumbnail}
                  alt={d().title}
                  class="news-hero app-top-art"
                  fallback={<img class="news-hero app-top-art" src={defaultNews} alt={d().title} draggable={false} />}
                />
                <span class="news-detail-cat">{d().categoryName || t('NEWS_DEFAULT_CATEGORY_M')}</span>
                <h1 class="news-detail-title">{d().title}</h1>
                <div class="news-detail-meta">
                  <span class="news-detail-source">{t('NEWS_SOURCE_M')}</span>
                  <Show when={d().publishedAt}>
                    <span>•</span>
                    <span>{t('NEWS_UPDATED_M', { date: formatDate(d().publishedAt) })}</span>
                  </Show>
                </div>
                <Show when={d().excerpt}>
                  <p class="news-detail-excerpt">{d().excerpt}</p>
                </Show>
                <NewsBody html={d().content} />
              </>
            )}
          </Match>
        </Switch>
      </div>
    </PullToRefresh>
  )
}
