import { createEffect, createMemo, createSignal, For, Match, on, onCleanup, Show, Switch } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import Button from '@/shared/ui/Button'
import EmptyState from '@/shared/ui/EmptyState'
import Icon from '@/shared/ui/Icon'
import IconButton from '@/shared/ui/IconButton'
import InitialsAvatar from '@/shared/ui/InitialsAvatar'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import SearchBar from '@/shared/ui/SearchBar'
import SkeletonList from '@/shared/ui/SkeletonList'
import { t } from '@/core/i18n/i18n'
import { filterPartnerServices, PARTNER_DETAIL_STALE_MS, partnerAllServicesKey } from '@/features/partner/api'
import { loadPartnerAllServices } from '@/features/partner/sample-detail'
import type { PartnerDetail, PartnerServiceSort } from '@/features/partner/types'
import PartnerLocationLine from '@/features/partner/components/PartnerLocationLine'
import PartnerRating from '@/features/partner/components/PartnerRating'
import PartnerServiceRow from '@/features/partner/components/PartnerServiceRow'
import PartnerServiceSortSheet from '@/features/partner/components/PartnerServiceSortSheet'
import '@/shared/styles/screen.css'
import '@/features/partner/partner.css'

/** Tất cả dịch vụ của một đối tác: tìm theo tên (không dấu), xếp theo giá. */
export default function PartnerAllServicesScreen(p: { id: string }) {
  const partner = createQuery(
    () => partnerAllServicesKey(p.id),
    () => loadPartnerAllServices(p.id),
    { staleMs: PARTNER_DETAIL_STALE_MS },
  )
  const [search, setSearch] = createSignal('')
  const [searchQuery, setSearchQuery] = createSignal('')
  // lọc khi ngừng gõ
  createEffect(
    on(search, (v) => {
      const timer = setTimeout(() => setSearchQuery(v), 300)
      onCleanup(() => clearTimeout(timer))
    }),
  )
  const [sort, setSort] = createSignal<PartnerServiceSort>('default')
  const [sortOpen, setSortOpen] = createSignal(false)

  return (
    <>
      <PullToRefresh sources={[partner]}>
        <Switch
          fallback={
            <div class="screen">
              <SkeletonList rows={4} avatar />
            </div>
          }
        >
          <Match when={partner.error()}>
            <div class="screen-state">
              <EmptyState
                icon="alert-triangle"
                title={t('PARTNER_DETAIL_FAILED_M')}
                description={errorMessage(partner.error())}
                action={
                  <Button variant="tinted" size="small" onClick={() => partner.refetch()}>
                    {t('COMMON_RETRY_M')}
                  </Button>
                }
              />
            </div>
          </Match>
          <Match when={partner.data() === null}>
            <div class="screen-state">
              <EmptyState icon="user-x" title={t('PARTNER_NOT_FOUND_M')} />
            </div>
          </Match>
          <Match when={partner.data()}>
            {(d) => (
              <PartnerServicesView
                detail={d()}
                search={search()}
                searchQuery={searchQuery()}
                sort={sort()}
                onSearch={setSearch}
                onOpenSort={() => setSortOpen(true)}
              />
            )}
          </Match>
        </Switch>
      </PullToRefresh>

      <PartnerServiceSortSheet visible={sortOpen()} value={sort()} onClose={() => setSortOpen(false)} onApply={setSort} />
    </>
  )
}

function PartnerServicesView(p: {
  detail: PartnerDetail
  search: string
  searchQuery: string
  sort: PartnerServiceSort
  onSearch: (v: string) => void
  onOpenSort: () => void
}) {
  const name = () => p.detail.name || t('PARTNER_DEFAULT_NAME_M')
  const services = createMemo(() => filterPartnerServices(p.detail.services, p.searchQuery, p.sort))
  const emptyText = () => t(p.searchQuery.trim() || p.sort !== 'default' ? 'PARTNER_SEARCH_SERVICES_EMPTY_M' : 'PARTNER_SERVICES_EMPTY_M')

  return (
    <div class="screen partner-all">
      <div class="partner-head">
        <InitialsAvatar class="partner-head-avatar" src={p.detail.avatar} name={name()} />
        <div class="partner-head-info">
          <h1 class="partner-head-name">{name()}</h1>
          <PartnerRating rating={p.detail.rating} reviewCount={p.detail.reviewCount} />
          <PartnerLocationLine detail={p.detail} />
        </div>
      </div>

      <section class="screen-section">
        <div class="partner-toolbar">
          <SearchBar class="partner-toolbar-search" value={p.search} placeholder={t('PARTNER_SEARCH_SERVICES_M')} noCancel onInput={p.onSearch} />
          <IconButton
            variant="outline"
            class="partner-filter-button"
            classList={{ 'is-active': p.sort !== 'default' }}
            aria-label={t('PARTNER_FILTER_M')}
            onClick={() => p.onOpenSort()}
          >
            <Icon name="sliders" size={18} />
          </IconButton>
        </div>
        <Show
          when={services().length}
          fallback={
            <div class="partner-empty-box">
              <p class="partner-state-text">{emptyText()}</p>
            </div>
          }
        >
          <div class="partner-services">
            <For each={services()}>{(s) => <PartnerServiceRow service={s} />}</For>
          </div>
        </Show>
      </section>
    </div>
  )
}
