import { For, Match, Show, Switch } from 'solid-js'
import { useStack } from 'oniva-design'
import Img from '@/shared/ui/Img'
import LinkButton from '@/shared/ui/LinkButton'
import Skeleton from '@/shared/ui/Skeleton'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import type { ServiceCatalog } from '@/shared/catalog/types'
import { CATEGORIES_PER_PAGE } from '@/features/services/constants'
import CardSlider from '@/features/services/components/CardSlider'
import '@/features/services/services.css'

function CategoryCard(p: { category: ServiceCatalog }) {
  const link = useStack().link(() => routes.categoryDetail(p.category.id, p.category.name))
  return (
    <button type="button" class="services-ex-category" onPointerDown={link.onPressStart} onClick={link.onClick}>
      <span class="services-ex-category-icon">
        <Img src={p.category.icon} class="services-ex-category-img" eager alt="" fallback={<span class="services-ex-category-img" />} />
      </span>
      <span class="services-ex-category-name">{p.category.name}</span>
    </button>
  )
}

/** Danh mục dịch vụ: slide 8 thẻ một trang. */
export default function ExploreCategories(p: { categories: ServiceCatalog[]; loading: boolean; failed: boolean; onRetry: () => void }) {
  return (
    <section class="services-ex-block" aria-label={t('SERVICES_CATEGORIES_TITLE_M')}>
      <Switch fallback={<CardSlider items={p.categories}>{(c) => <CategoryCard category={c} />}</CardSlider>}>
        <Match when={p.loading && !p.categories.length}>
          <div class="services-ex-slider">
            <div class="services-ex-categories">
              <For each={Array.from({ length: CATEGORIES_PER_PAGE })}>{() => <Skeleton height="62px" radius="var(--app-radius-md)" />}</For>
            </div>
          </div>
        </Match>
        <Match when={!p.categories.length}>
          <div class="services-empty-box">
            <span>{t(p.failed ? 'COMMON_ERROR_M' : 'SERVICES_CATEGORIES_EMPTY_M')}</span>
            <Show when={p.failed}>
              <LinkButton onClick={() => p.onRetry()}>{t('COMMON_RETRY_M')}</LinkButton>
            </Show>
          </div>
        </Match>
      </Switch>
    </section>
  )
}
