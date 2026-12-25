import { img } from '@/core/assets/image-map'
import { createSignal, For, Show } from 'solid-js'
import { useStack } from 'oniva-design'
import { createQuery } from 'oniva-kit/cache/query'
import Img from '@/shared/ui/Img'
import LocationPill from '@/shared/ui/LocationPill'
import SearchPill from '@/shared/ui/SearchPill'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import Skeleton from '@/shared/ui/Skeleton'
import Slideshow from '@/shared/ui/Slideshow'
import { routes } from '@/app/routes'
import { isLoggedIn } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { listServiceCatalogs, listServiceCategories, serviceCategoriesKey } from '@/shared/catalog/api'
import type { ServiceCatalog } from '@/shared/catalog/types'
import { listPartnersByCategory, listTopPartners, partnersByCategoryKey, topPartnersKey } from '@/shared/partners/api'
import { SAMPLE_PARTNERS } from '@/shared/partners/sample'
import CardSlider from '@/features/services/components/CardSlider'
import ExploreOffers from '@/features/services/components/ExploreOffers'
import { FeaturedPartners, ProviderPartners } from '@/features/services/components/ExplorePartners'
import { SERVICES_BANNERS, SHOW_LOCATION } from '@/features/services/constants'
import ServicesLocationSheet from '@/features/services/screens/ServicesLocationSheet'

const defaultServiceIcon = img('COMMON_SERVICE_DEFAULT_ICON_M')
import '@/shared/styles/screen.css'
import '@/features/services/services.css'

const STALE_MS = 5 * 60_000

/** Một dịch vụ con: bấm mở màn Chi tiết dịch vụ (`ServiceDetailScreen`). */
function ChildServiceCard(p: { service: ServiceCatalog; fallbackIcon?: string }) {
  const link = useStack().link(() => routes.serviceDetail(p.service.id))
  return (
    <button type="button" class="services-ex-category" onPointerDown={link.onPressStart} onClick={link.onClick}>
      <span class="services-ex-category-icon">
        <Img
          src={p.service.icon || p.fallbackIcon || defaultServiceIcon}
          class="services-ex-category-img"
          eager
          alt=""
          fallback={<Img src={defaultServiceIcon} class="services-ex-category-img" />}
        />
      </span>
      <span class="services-ex-category-name">{p.service.name}</span>
    </button>
  )
}

/**
 * Chi tiết danh mục dịch vụ cha, cùng bố cục với tab Dịch vụ: tìm kiếm trên đầu, dịch vụ cung cấp (slide 8), banner,
 * ưu đãi, đối tác nổi bật, đối tác cung cấp dịch vụ. Chưa có dữ liệu đối tác thì hiện đối tác mẫu.
 */
export default function CategoryDetailScreen(p: { categoryId: string; title?: string }) {
  const [provinceId, setProvinceId] = createSignal('')
  const [locationLabel, setLocationLabel] = createSignal('')
  const [sheetOpen, setSheetOpen] = createSignal(false)

  const children = createQuery(
    () => `catalog:children:${p.categoryId}`,
    () => listServiceCatalogs({ parentId: p.categoryId }),
    { staleMs: STALE_MS },
  )
  const top = createQuery(
    () => isLoggedIn() && topPartnersKey(),
    () => listTopPartners(),
    { staleMs: STALE_MS },
  )
  const area = () => ({ categoryId: p.categoryId, provinceId: provinceId() || undefined })
  const providers = createQuery(
    () => isLoggedIn() && partnersByCategoryKey(area()),
    () => listPartnersByCategory(area()),
    { staleMs: STALE_MS },
  )

  // dịch vụ con chưa có icon riêng thì dùng icon của danh mục cha (từ server)
  const categories = createQuery(serviceCategoriesKey, () => listServiceCategories(), { staleMs: STALE_MS })
  const parentIcon = () => categories.data()?.find((c) => c.id === p.categoryId)?.icon
  const childItems = () => children.data()?.items ?? []
  const banners = () => SERVICES_BANNERS.map((b) => ({ id: b.id, image: b.image, title: '' }))
  const orSample = <T,>(items: T[] | undefined, sample: T[]) => (items?.length ? items : sample)

  return (
    <>
      <ScreenHeader
        title={p.title || t('SERVICES_TITLE_M')}
        right={SHOW_LOCATION ? <LocationPill label={locationLabel() || t('SERVICES_LOCATION_PICK_M')} onPress={() => setSheetOpen(true)} /> : undefined}
      >
        <SearchPill placeholder={t('SERVICES_SEARCH_PLACEHOLDER_M')} />
      </ScreenHeader>
      <PullToRefresh sources={[children, top, providers]}>
        <div class="services-ex">
          <div class="services-ex-group">
            <section class="services-ex-block" aria-label={t('SERVICES_PROVIDED_SERVICES_TITLE_M')}>
              <Show
                when={!children.loading() || childItems().length > 0}
                fallback={
                  <div class="services-ex-slider">
                    <div class="services-ex-categories">
                      <For each={[0, 1, 2, 3, 4, 5, 6, 7]}>{() => <Skeleton height="62px" radius="var(--app-radius-md)" />}</For>
                    </div>
                  </div>
                }
              >
                <Show when={childItems().length > 0} fallback={<div class="services-empty-box">{t('SERVICES_PROVIDED_SERVICES_EMPTY_M')}</div>}>
                  <CardSlider items={childItems()}>{(s) => <ChildServiceCard service={s} fallbackIcon={parentIcon()} />}</CardSlider>
                </Show>
              </Show>
            </section>
            <div class="services-ex-block">
              <Slideshow class="services-banner" slides={banners()} />
            </div>
          </div>
          <ExploreOffers />
          <FeaturedPartners partners={orSample(top.data(), SAMPLE_PARTNERS)} loading={top.loading() && !top.data()} />
          <ProviderPartners
            categoryId={p.categoryId}
            partners={orSample(providers.data()?.items, SAMPLE_PARTNERS)}
            loading={providers.loading() && !providers.data()}
          />
        </div>
      </PullToRefresh>
      <ServicesLocationSheet
        visible={sheetOpen()}
        provinceId={provinceId()}
        locating={false}
        onLocate={() => setSheetOpen(false)}
        onApply={(id, name) => {
          setProvinceId(id)
          setLocationLabel(id ? name : '')
          setSheetOpen(false)
        }}
        onClose={() => setSheetOpen(false)}
      />
    </>
  )
}
