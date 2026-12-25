export type NewsCategoryDto = {
  Id: number
  CateName?: string | null
  CateSlug?: string | null
  SortOrder?: number | null
  IsActived?: boolean | null
}

/** Bài viết (NewsPosts), đúng dạng backend. Mốc thời gian là giây Unix. */
export type NewsPostDto = {
  Id: number
  CategoryId?: number | null
  PostTitle?: string | null
  PostSlug?: string | null
  PostExcerpt?: string | null
  PostContent?: string | null
  PostThumbnail?: string | null
  PostStatus?: number | null
  PublishedAt?: number | null
  CreatedDate?: number | null
  UpdatedDate?: number | null
  IsActived?: boolean | null
  NewsCategory?: NewsCategoryDto | null
}

export type NewsCategory = { id: string; name: string; order: number }

export type NewsPost = {
  id: string
  categoryId?: string
  categoryName: string
  title: string
  excerpt: string
  /** HTML. */
  content: string
  thumbnail: string
  /** ms; 0 khi backend không trả. */
  publishedAt: number
}

export type NewsQuery = { categoryId?: string; search?: string }
