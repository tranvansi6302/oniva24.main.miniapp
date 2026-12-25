import { createEffect, createSignal, For, Match, on, onMount, Switch, untrack } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import { debounced } from 'oniva-kit/utils/debounced'
import { createPaged } from 'oniva-kit/utils/paged'
import Button from '@/shared/ui/Button'
import Chip from '@/shared/ui/Chip'
import EmptyState from '@/shared/ui/EmptyState'
import InfiniteList from '@/shared/ui/InfiniteList'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import SearchInput from '@/shared/ui/SearchInput'
import SkeletonList from '@/shared/ui/SkeletonList'
import { t } from '@/core/i18n/i18n'
import { listNewsCategories, listNewsPosts, NEWS_PAGE_SIZE, newsCategoriesKey } from '@/shared/news/api'
import NewsRow from '@/features/news/components/NewsRow'
import '@/shared/styles/screen.css'
import '@/features/news/news.css'

/** Danh mục ít đổi: giữ 5 phút rồi mới tải lại ngầm. */
const CATEGORY_STALE_MS = 5 * 60_000
/** Chiều cao một dòng (ảnh 72 + khoảng cách 16), để InfiniteList ước lượng thanh cuộn. */
const ROW_HEIGHT = 88

/** Danh sách tin tức: tìm kiếm + chip danh mục dính trên đầu, danh sách nền trắng tải dần, kéo xuống để làm mới. */
export default function NewsScreen(p: { categoryId?: string }) {
  // danh mục ban đầu lấy từ route một lần; sau đó người dùng tự chọn
  const [category, setCategory] = createSignal(untrack(() => p.categoryId ?? ''))
  const [search, setSearch] = createSignal('')
  // debounced tự theo dõi `search` trong effect của nó
  // eslint-disable-next-line solid/reactivity
  const keyword = debounced(search)

  const categories = createQuery(
    () => newsCategoriesKey(),
    () => listNewsCategories(),
    { staleMs: CATEGORY_STALE_MS },
  )
  const list = createPaged(
    (page, size) => listNewsPosts({ categoryId: category() || undefined, search: keyword() || undefined }, { page, pageSize: size }),
    NEWS_PAGE_SIZE,
  )
  onMount(list.start)
  // đổi danh mục / từ khoá: tải lại từ trang 1
  createEffect(on([category, keyword], () => void list.reset(), { defer: true }))

  const loadError = () => (list.error() ? errorMessage(list.error(), t('NEWS_LOAD_ERROR_M')) : undefined)

  return (
    <>
      <ScreenHeader title={t('NEWS_TITLE_M')}>
        <div class="news-tools">
          <SearchInput round value={search()} placeholder={t('NEWS_SEARCH_PLACEHOLDER_M')} onInput={setSearch} />
          <div class="news-tabs">
            <Chip class="news-tab" on={!category()} onClick={() => setCategory('')}>
              {t('NEWS_ALL_M')}
            </Chip>
            <For each={categories.data()}>
              {(c) => (
                <Chip class="news-tab" on={category() === c.id} onClick={() => setCategory(c.id)}>
                  {c.name}
                </Chip>
              )}
            </For>
          </div>
        </div>
      </ScreenHeader>
      <PullToRefresh sources={[categories, list]}>
        <div class="screen news-list">
          <Switch>
            <Match when={list.firstLoad()}>
              <SkeletonList rows={5} />
            </Match>
            <Match when={loadError() && !list.items().length}>
              <EmptyState
                icon="alert-triangle"
                title={t('NEWS_LOAD_ERROR_M')}
                description={loadError()}
                action={
                  <Button size="small" variant="tinted" onClick={() => void list.reset()}>
                    {t('COMMON_RETRY_M')}
                  </Button>
                }
              />
            </Match>
            <Match when={!list.items().length}>
              <EmptyState icon="search" title={t('NEWS_EMPTY_M')} description={t('NEWS_EMPTY_HINT_M')} />
            </Match>
            <Match when={true}>
              <InfiniteList
                items={list.items()}
                rowHeight={ROW_HEIGHT}
                hasMore={list.hasMore()}
                loading={list.loading()}
                error={loadError()}
                endText={t('COMMON_END_M')}
                onLoadMore={list.more}
              >
                {(post) => <NewsRow post={post} />}
              </InfiniteList>
            </Match>
          </Switch>
        </div>
      </PullToRefresh>
    </>
  )
}
