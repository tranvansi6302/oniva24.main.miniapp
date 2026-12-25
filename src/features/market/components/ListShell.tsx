import { For, Show, type Component, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { useStack } from 'oniva-design'
import { t } from '@/core/i18n/i18n'
import EmptyState from '@/shared/ui/EmptyState'
import Icon from '@/shared/ui/Icon'
import Img from '@/shared/ui/Img'
import MiniHeader from '@/shared/ui/MiniHeader'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import SearchInput from '@/shared/ui/SearchInput'

/** Một tab nhóm: có `image` thì hiện ảnh icon, không thì hiện icon vẽ. */
export type ListTab = { id: string; label: string; icon: Component<{ size?: number }>; image?: string }

type Props = {
  keyword: string
  onKeyword: (value: string) => void
  placeholder: string
  autofocus?: boolean
  tabs: ListTab[]
  tab: string
  onTab: (id: string) => void
  empty: boolean
  /** Xếp card 2 cột (rao vặt, OCOP, lưu trú, việc làm) thay vì danh sách dòng. */
  grid?: boolean
  children: JSX.Element
  /** Có ảnh header (OCOP, lưu trú, việc làm): tiêu đề và ô tìm nằm trên ảnh, tab nằm dưới. */
  hero?: { image: string; title: string }
  /** Banner trên danh sách; đang gõ tìm thì ẩn. */
  banner?: string
  /** Banner OCOP cao hơn các banner còn lại: giữ đúng tỉ lệ để không mất logo. */
  tallBanner?: boolean
  /** Tiêu đề + bộ lọc ngay trên danh sách. */
  heading?: JSX.Element
  /** Nút nổi ở góc dưới (rao vặt: Đăng tin). */
  fab?: JSX.Element
}

/** Khung trang danh sách (đồ ăn, OCOP, lưu trú, việc làm): header, ô tìm, tab có icon, rồi danh sách. */
export default function ListShell(p: Props) {
  const stack = useStack()
  const search = (bare?: boolean) => (
    <SearchInput
      round={!bare}
      white={!bare}
      bare={bare}
      autofocus={p.autofocus}
      value={p.keyword}
      onInput={(v) => p.onKeyword(v)}
      placeholder={p.placeholder}
    />
  )
  const tabs = () => (
    <div class="market-tabs">
      <For each={p.tabs}>
        {(tab) => (
          <button type="button" class="market-tab" aria-pressed={p.tab === tab.id} onClick={() => p.onTab(tab.id)}>
            <Img class="market-tab-art" src={tab.image} eager fallback={<Dynamic component={tab.icon} size={20} />} />
            {tab.label}
          </button>
        )}
      </For>
    </div>
  )

  return (
    <div class="food market-screen" classList={{ 'has-fab': !!p.fab }}>
      <Show
        when={p.hero}
        fallback={
          <ScreenHeader tone="soft" field={search()}>
            {tabs()}
          </ScreenHeader>
        }
      >
        {(hero) => (
          <>
            <ScreenHeader image={hero().image} title={hero().title}>
              {search(true)}
            </ScreenHeader>
            <div class="market-tools">{tabs()}</div>
            <MiniHeader>
              <button type="button" class="app-screen-header-back" aria-label={t('COMMON_BACK_M')} onClick={() => stack.pop()}>
                <Icon name="chevron-left" size={22} color="currentColor" />
              </button>
              <div class="ui-mini-head-grow">
                <SearchInput value={p.keyword} onInput={(v) => p.onKeyword(v)} placeholder={p.placeholder} />
              </div>
            </MiniHeader>
          </>
        )}
      </Show>

      <section class="food-block">
        <Show when={p.banner && !p.keyword}>
          <Img class={p.tallBanner ? 'market-banner is-tall' : 'market-banner'} src={p.banner} alt="" eager />
        </Show>
        {p.heading}
        <Show when={!p.empty} fallback={<EmptyState icon="search" title={t('MARKET_EMPTY_M')} />}>
          <div class={p.grid ? 'market-grid' : 'food-list'}>{p.children}</div>
        </Show>
      </section>
      <Show when={p.fab}>
        <div class="market-post">{p.fab}</div>
      </Show>
    </div>
  )
}
