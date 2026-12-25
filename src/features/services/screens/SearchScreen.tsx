import { createMemo, createSignal, For, Match, Show, Switch } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import { debounced } from 'oniva-kit/utils/debounced'
import { errorMessage } from 'oniva-kit/http/http-error'
import Button from '@/shared/ui/Button'
import Chip from '@/shared/ui/Chip'
import EmptyState from '@/shared/ui/EmptyState'
// import Icon from '@/shared/ui/Icon'
// import IconButton from '@/shared/ui/IconButton'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import SearchInput from '@/shared/ui/SearchInput'
import Skeleton from '@/shared/ui/Skeleton'
import { t } from '@/core/i18n/i18n'
import { keepSideways } from '@/shared/gesture/keep-sideways'
import { listServiceCatalogs, listServiceCategories, serviceCategoriesKey } from '@/shared/catalog/api'
import SearchResultItem from '@/features/services/components/SearchResultItem'
import { POPULAR_SEARCHES, SEARCH_DEBOUNCE_MS } from '@/features/services/constants'
import { buildSearchResults } from '@/features/services/search-results'
import type { SearchSort } from '@/features/services/types'
import SearchSortSheet from '@/features/services/screens/SearchSortSheet'
import '@/shared/styles/screen.css'
import '@/features/services/services.css'

/** Kết quả tìm còn mới trong 1 phút; danh mục (để gắn tên) 5 phút. */
const SEARCH_STALE_MS = 60_000
const CATEGORY_STALE_MS = 5 * 60_000
/** Lọc ở máy nên cần đủ danh sách (hơn một trang mặc định 100). */
const SEARCH_PAGE = { page: 1, pageSize: 500 }

/** Tìm dịch vụ con theo tên / mô tả / danh mục, lọc nhanh theo danh mục, xếp theo tên; bấm kết quả mở chi tiết dịch vụ. `q`: từ khoá mở sẵn. */
export default function SearchScreen(p: { q?: string }) {
  // eslint-disable-next-line solid/reactivity -- từ khoá ban đầu, sau đó người dùng tự gõ
  const [text, setText] = createSignal(p.q ?? '')
  // eslint-disable-next-line solid/reactivity -- debounced tự theo dõi accessor
  const query = debounced(() => text().trim(), SEARCH_DEBOUNCE_MS)
  const [sort, setSort] = createSignal<SearchSort>('default')
  const [sortOpen, setSortOpen] = createSignal(false)

  // tải cả danh sách một lần rồi lọc ở máy: tìm của server phân biệt hoa thường ("chăm" không ra "Chăm cây")
  const services = createQuery(
    () => 'services:search:all',
    async () => (await listServiceCatalogs({ onlyChildren: true }, SEARCH_PAGE)).items,
    { staleMs: SEARCH_STALE_MS },
  )
  const categories = createQuery(serviceCategoriesKey, () => listServiceCategories(), { staleMs: CATEGORY_STALE_MS })
  const results = createMemo(() => buildSearchResults(services.data() ?? [], categories.data() ?? [], query(), sort()))

  // lọc theo danh mục: chỉ hiện những danh mục đang có kết quả; danh mục đang chọn hết kết quả thì coi như "Tất cả"
  const [picked, setPicked] = createSignal('')
  const filters = createMemo(() => (categories.data() ?? []).filter((c) => results().some((x) => x.parentId === c.id)))
  const category = () => (filters().some((c) => c.id === picked()) ? picked() : '')
  const shown = createMemo(() => (category() ? results().filter((x) => x.parentId === category()) : results()))
  const popular = () => (
    <section class="services-search-popular">
      <h2 class="services-search-title">{t('SERVICES_SEARCH_POPULAR_M')}</h2>
      <div class="services-search-tags">
        <For each={POPULAR_SEARCHES}>{(word) => <Chip onClick={() => setText(word)}>{word}</Chip>}</For>
      </div>
    </section>
  )

  return (
    <>
      <PullToRefresh sources={[services, categories]}>
        <ScreenHeader field={<SearchInput round value={text()} placeholder={t('SERVICES_SEARCH_INPUT_PLACEHOLDER_M')} autofocus onInput={setText} />}>
          <Show when={filters().length > 1}>
            <div class="services-search-filters" ref={keepSideways}>
              <Chip on={!category()} onClick={() => setPicked('')}>
                {t('SERVICES_SEARCH_ALL_M')}
              </Chip>
              <For each={filters()}>
                {(c) => (
                  <Chip on={category() === c.id} onClick={() => setPicked(c.id)}>
                    {c.name}
                  </Chip>
                )}
              </For>
            </div>
          </Show>
          {/* Tạm ẩn nút filter bên trái (hiện khi đang gõ tìm); mở lại thì bỏ comment cùng import Icon / IconButton
          <Show when={query().length > 0}>
            <IconButton
              variant="outline"
              class={`services-search-filter ${sort() !== 'default' ? 'is-active' : ''}`}
              aria-label={t('SERVICES_FILTER_TITLE_M')}
              onClick={() => setSortOpen(true)}
            >
              <Icon name="sliders" size={18} color="currentColor" />
              <Show when={sort() !== 'default'}>
                <span class="services-search-filter-dot" />
              </Show>
            </IconButton>
          </Show>
          */}
        </ScreenHeader>
        <div class="services-search">
          <Switch
            fallback={
              <>
                <Show when={!text().trim() && !category()}>{popular()}</Show>
                <section>
                  <h2 class="services-search-title">
                    {text().trim() ? t('SERVICES_SEARCH_COUNT_M', { n: shown().length }) : t('SERVICES_SEARCH_LIST_TITLE_M')}
                  </h2>
                  <div class="services-results">
                    <For each={shown()}>{(x) => <SearchResultItem item={x} />}</For>
                  </div>
                </section>
              </>
            }
          >
            <Match when={services.error()}>
              <EmptyState
                icon="alert-triangle"
                title={t('COMMON_ERROR_M')}
                description={errorMessage(services.error())}
                action={
                  <Button variant="tinted" onClick={() => services.refetch()}>
                    {t('COMMON_RETRY_M')}
                  </Button>
                }
              />
            </Match>
            <Match when={!services.data()}>
              <div class="services-results">
                <For each={[0, 1, 2, 3, 4, 5]}>
                  {() => (
                    <div class="services-result is-skeleton">
                      <Skeleton width="44px" height="44px" radius="var(--app-radius-md)" />
                      <span class="services-result-info">
                        <Skeleton width="70%" height="14px" />
                        <Skeleton width="40%" height="12px" />
                      </span>
                    </div>
                  )}
                </For>
              </div>
            </Match>
            <Match when={!results().length}>
              <EmptyState icon="search" title={t(query() ? 'SERVICES_SEARCH_EMPTY_RESULTS_M' : 'SERVICES_SEARCH_EMPTY_LIST_M')} />
              <Show when={query()}>{popular()}</Show>
            </Match>
          </Switch>
        </div>
      </PullToRefresh>
      <SearchSortSheet
        visible={sortOpen()}
        value={sort()}
        onApply={(s) => {
          setSort(s)
          setSortOpen(false)
        }}
        onClose={() => setSortOpen(false)}
      />
    </>
  )
}
