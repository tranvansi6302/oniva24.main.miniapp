import { listNewsPosts } from '@/shared/news/api'
import type { NewsPost } from '@/shared/news/types'

export const HOME_NEWS_LIMIT = 6

/** GET /common/NewsPosts?pageNumber=1&pageSize=6 — bài mới cho mục Tin tức trên trang chủ. */
export const listHomeNews = async (signal?: AbortSignal): Promise<NewsPost[]> => (await listNewsPosts({}, { page: 1, pageSize: HOME_NEWS_LIMIT }, signal)).items

export const homeNewsKey = () => 'home:news'
