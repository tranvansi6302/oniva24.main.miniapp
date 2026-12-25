import type { PageParams, Paged } from 'oniva-kit/http/types'
import { callRpc } from '@/core/grpc/result'
import { commonsQueryTransport } from '@/core/grpc/transport'
import { i32, paging, strTrim } from '@/core/grpc/wrappers'
import { fromPagedDto, itemsOf, type PagedDto } from '@/core/http/backend-paged'
import { NewsCategoryQueryClient } from '@/protos/news_categories_query.client'
import { NewsPostsQueryClient } from '@/protos/news_posts_query.client'
import type { NewsCategory, NewsCategoryDto, NewsPost, NewsPostDto, NewsQuery } from '@/shared/news/types'

export const NEWS_PAGE_SIZE = 10

const postsClient = () => new NewsPostsQueryClient(commonsQueryTransport())
const categoriesClient = () => new NewsCategoryQueryClient(commonsQueryTransport())

/** Giây Unix → ms (backend cũ có chỗ trả sẵn ms). */
const toMs = (v: number | null | undefined) => (!v ? 0 : v < 1e12 ? v * 1000 : v)

export const toNewsCategory = (d: NewsCategoryDto): NewsCategory => ({ id: String(d.Id), name: d.CateName?.trim() ?? '', order: d.SortOrder ?? 0 })

export const toNewsPost = (d: NewsPostDto): NewsPost => ({
  id: String(d.Id),
  categoryId: d.CategoryId ? String(d.CategoryId) : undefined,
  categoryName: d.NewsCategory?.CateName?.trim() ?? '',
  title: d.PostTitle?.trim() ?? '',
  excerpt: d.PostExcerpt?.trim() ?? '',
  content: d.PostContent ?? '',
  thumbnail: d.PostThumbnail?.trim() ?? '',
  publishedAt: toMs(d.PublishedAt) || toMs(d.CreatedDate),
})

/** gRPC NewsPosts.NewsPostsQuery/GetAllNewsPosts — chỉ bài đang hiện. */
export const listNewsPosts = async (q: NewsQuery, params: PageParams, signal?: AbortSignal): Promise<Paged<NewsPost>> =>
  fromPagedDto(
    await callRpc<PagedDto<NewsPostDto>>(
      postsClient().getAllNewsPosts(
        {
          pagingOption: paging(params),
          categoryId: i32(q.categoryId),
          search: strTrim(q.search),
        },
        { abort: signal },
      ),
    ),
    params,
    toNewsPost,
  )

export const newsPostsKey = (q: NewsQuery) => `news:${q.categoryId ?? ''}:${q.search?.trim() ?? ''}`

/** gRPC NewsPosts.NewsPostsQuery/GetDetailNewsPosts */
export const getNewsPost = async (id: string, signal?: AbortSignal): Promise<NewsPost> =>
  toNewsPost(await callRpc<NewsPostDto>(postsClient().getDetailNewsPosts({ id: i32(id) }, { abort: signal })))

export const newsPostKey = (id: string) => `news-post:${id}`

/** gRPC NewsCategory.NewsCategoryQuery/GetAllNewsCategories — chỉ danh mục đang bật, theo thứ tự backend. */
export const listNewsCategories = async (signal?: AbortSignal): Promise<NewsCategory[]> =>
  itemsOf(
    await callRpc<PagedDto<NewsCategoryDto>>(categoriesClient().getAllNewsCategories({ pagingOption: paging({ page: 1, pageSize: 100 }) }, { abort: signal })),
  )
    .filter((d) => d.IsActived !== false)
    .map(toNewsCategory)
    .sort((a, b) => a.order - b.order)

export const newsCategoriesKey = () => 'news-categories'
