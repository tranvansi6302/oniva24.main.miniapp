import { createEffect, createMemo, createSignal, For, Match, on, onCleanup, Switch, untrack } from 'solid-js'
import { createQuery, prefetchQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import { createPaged } from 'oniva-kit/utils/paged'
import Button from '@/shared/ui/Button'
import Chip from '@/shared/ui/Chip'
import EmptyState from '@/shared/ui/EmptyState'
import Icon from '@/shared/ui/Icon'
import IconButton from '@/shared/ui/IconButton'
import InfiniteList from '@/shared/ui/InfiniteList'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import SearchInput from '@/shared/ui/SearchInput'
import SkeletonList from '@/shared/ui/SkeletonList'
import { isLoggedIn } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import PartnerRow from '@/shared/partners/PartnerRow'
import { SAMPLE_PARTNERS } from '@/shared/partners/sample'
import { listServiceCategories, serviceCategoriesKey } from '@/shared/catalog/api'
import { listPartnersByCategory, PARTNER_PAGE_SIZE } from '@/shared/partners/api'
import { PARTNER_DETAIL_STALE_MS, partnerDetailKey } from '@/features/partner/api'
import { loadPartnerDetail } from '@/features/partner/sample-detail'
import PartnerFilterSheet, { type PartnerFilter } from '@/features/partner/components/PartnerFilterSheet'
import '@/shared/styles/screen.css'
import '@/features/partner/partner.css'

const CATEGORY_STALE_MS = 5 * 60 * 1000
const SEARCH_DELAY_MS = 350
const prefetch = (id: string) => prefetchQuery(partnerDetailKey(id), () => loadPartnerDetail(id), PARTNER_DETAIL_STALE_MS)
/** Cao một thẻ đối tác + khoảng cách dưới (InfiniteList dùng làm kích thước ước lượng). */
const CARD_ROW_HEIGHT = 78

/** Đối tác theo danh mục dịch vụ: tab danh mục, tìm theo tên dịch vụ, lọc thứ tự phạm vi nhận đơn. */
export default function PartnerServicesScreen(p: { categoryId?: string; openFilter?: boolean }) {
  let tabsEl: HTMLDivElement | undefined
  // tham số route chỉ là giá trị ban đầu: sau đó người dùng tự đổi tab / mở sheet
  const initial = untrack(() => ({ categoryId: p.categoryId, openFilter: !!p.openFilter }))
  const [categoryId, setCategoryId] = createSignal(initial.categoryId)
  const [filterOpen, setFilterOpen] = createSignal(initial.openFilter)
  const [search, setSearch] = createSignal('')
  const [searchQuery, setSearchQuery] = createSignal('')
  // chỉ gọi API khi ngừng gõ
  createEffect(
    on(search, (v) => {
      const timer = setTimeout(() => setSearchQuery(v.trim()), SEARCH_DELAY_MS)
      onCleanup(() => clearTimeout(timer))
    }),
  )
  const [filter, setFilter] = createSignal<PartnerFilter>({ descending: true })

  const categories = createQuery(serviceCategoriesKey, () => listServiceCategories(), { staleMs: CATEGORY_STALE_MS })
  // chưa đăng nhập thì API không trả đối tác: hiện đối tác mẫu (lọc theo tên đang tìm)
  const samples = () => SAMPLE_PARTNERS.filter((x) => x.name.toLowerCase().includes(searchQuery().toLowerCase()))
  const list = createPaged(async (page, pageSize) => {
    const sample = { items: samples(), page, pageSize, total: samples().length, hasMore: false }
    if (!isLoggedIn()) return sample
    // server lỗi hoặc chưa có đối tác nào: vẫn hiện đối tác mẫu để xem và đặt được
    try {
      const found = await listPartnersByCategory({ categoryId: categoryId(), search: searchQuery(), descending: filter().descending }, { page, pageSize })
      return page === 1 && !found.items.length && !categoryId() && !searchQuery() ? sample : found
    } catch (e) {
      if (page > 1) throw e
      return sample
    }
  }, PARTNER_PAGE_SIZE)
  createEffect(on([categoryId, searchQuery, filter, isLoggedIn], () => void list.reset()))

  // id trống = tab "Tất cả" (không lọc danh mục)
  const tabs = createMemo<{ id?: string; name: string }[]>(() => [
    { name: t('PARTNER_ALL_CATEGORIES_M') },
    ...(categories.data() ?? []).map((c) => ({ id: c.id, name: c.name })),
  ])
  // tab đang chọn luôn nằm trong tầm nhìn (mở từ một danh mục ở cuối hàng, hoặc bấm tab sát mép)
  createEffect(
    on(
      () => [categoryId(), tabs().length],
      () => requestAnimationFrame(() => tabsEl?.querySelector('.is-on')?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })),
      { defer: true },
    ),
  )

  const filtered = () => !filter().descending
  const openFilter = () => setFilterOpen(true)
  const listError = () => (list.error() ? errorMessage(list.error()) : undefined)

  return (
    <>
      <ScreenHeader title={t('PARTNER_LIST_TITLE_M')}>
        <div class="partner-tools">
          <div class="partner-toolbar">
            <SearchInput class="partner-toolbar-search" round value={search()} placeholder={t('PARTNER_SEARCH_PLACEHOLDER_M')} onInput={setSearch} />
            <IconButton
              variant="outline"
              class="partner-filter-button"
              classList={{ 'is-active': filtered() }}
              aria-label={t('PARTNER_FILTER_M')}
              onClick={openFilter}
            >
              <Icon name="sliders" size={18} />
            </IconButton>
          </div>

          <div class="partner-tabs" ref={tabsEl}>
            <For each={tabs()}>
              {(c) => (
                <Chip class="partner-tab" on={categoryId() === c.id} onClick={() => setCategoryId(c.id)}>
                  {c.name}
                </Chip>
              )}
            </For>
          </div>
        </div>
      </ScreenHeader>
      <PullToRefresh sources={[categories, list]}>
        <div class="screen partner-list">
          <section class="screen-section">
            <Switch
              fallback={
                <InfiniteList
                  items={list.items()}
                  rowHeight={CARD_ROW_HEIGHT}
                  hasMore={list.hasMore()}
                  loading={list.loading()}
                  error={listError()}
                  endText={t('COMMON_END_M')}
                  onLoadMore={() => void list.more()}
                >
                  {(x) => (
                    <div class="partner-card-row">
                      <PartnerRow partner={x} tone={Number(x.id.replace(/\D/g, '')) - 1} onPress={() => prefetch(x.id)} />
                    </div>
                  )}
                </InfiniteList>
              }
            >
              <Match when={list.firstLoad()}>
                <SkeletonList rows={3} avatar />
              </Match>
              <Match when={listError() && !list.items().length}>
                <EmptyState
                  icon="alert-triangle"
                  title={t('PARTNER_LOAD_FAILED_M')}
                  description={listError()}
                  action={
                    <Button variant="tinted" size="small" onClick={() => void list.reset()}>
                      {t('COMMON_RETRY_M')}
                    </Button>
                  }
                />
              </Match>
              <Match when={!list.items().length}>
                <EmptyState icon="user-x" title={t('PARTNER_EMPTY_TITLE_M')} description={t('PARTNER_EMPTY_M')} />
              </Match>
            </Switch>
          </section>
        </div>
      </PullToRefresh>

      <PartnerFilterSheet visible={filterOpen()} value={filter()} onClose={() => setFilterOpen(false)} onApply={setFilter} />
    </>
  )
}
