import { createMemo, createSignal } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import Slideshow from '@/shared/ui/Slideshow'
import { isLoggedIn } from '@/core/auth/session'
import { listServiceCategories, serviceCategoriesKey } from '@/shared/catalog/api'
import { listPartnersByCategory, listTopPartners, partnersByCategoryKey, topPartnersKey } from '@/shared/partners/api'
import ExploreCategories from '@/features/services/components/ExploreCategories'
import ExploreHeader from '@/features/services/components/ExploreHeader'
import ExploreOffers from '@/features/services/components/ExploreOffers'
import { FeaturedPartners, ProviderPartners } from '@/features/services/components/ExplorePartners'
import { SERVICES_BANNERS } from '@/features/services/constants'
import { SAMPLE_PARTNERS } from '@/shared/partners/sample'
import ServicesLocationSheet from '@/features/services/screens/ServicesLocationSheet'
import '@/shared/styles/screen.css'
import '@/features/services/services.css'

const STALE_MS = 5 * 60_000

/**
 * Màn Đặt dịch vụ: tìm kiếm + chọn khu vực, danh mục (thẻ 2 cột), banner, ưu đãi, đối tác nổi bật, đối tác cung cấp dịch vụ.
 * API đối tác cần đăng nhập; chưa có dữ liệu thì hiện đối tác mẫu (sample-partners.ts).
 */
export default function ServicesScreen() {
  const [provinceId, setProvinceId] = createSignal('')
  const [locationLabel, setLocationLabel] = createSignal('')
  const [sheetOpen, setSheetOpen] = createSignal(false)

  const categories = createQuery(serviceCategoriesKey, () => listServiceCategories(), { staleMs: STALE_MS })
  const top = createQuery(
    () => isLoggedIn() && topPartnersKey(),
    () => listTopPartners(),
    { staleMs: STALE_MS },
  )
  const area = () => ({ provinceId: provinceId() || undefined })
  const providers = createQuery(
    () => isLoggedIn() && partnersByCategoryKey(area()),
    () => listPartnersByCategory(area()),
    { staleMs: STALE_MS },
  )
  const orSample = <T,>(items: T[] | undefined, sample: T[]) => (items?.length ? items : sample)
  const banners = createMemo(() => SERVICES_BANNERS.map((b) => ({ id: b.id, image: b.image, title: '' })))

  return (
    <>
      <PullToRefresh sources={[categories, top, providers]}>
        <ExploreHeader location={locationLabel()} onLocation={() => setSheetOpen(true)} />
        <div class="services-ex">
          <div class="services-ex-group">
            <ExploreCategories
              categories={categories.data() ?? []}
              loading={categories.loading()}
              failed={!!categories.error()}
              onRetry={() => categories.refetch()}
            />
            <div class="services-ex-block">
              <Slideshow class="services-banner" slides={banners()} />
            </div>
          </div>
          <ExploreOffers />
          <FeaturedPartners partners={orSample(top.data(), SAMPLE_PARTNERS)} loading={top.loading() && !top.data()} />
          <ProviderPartners partners={orSample(providers.data()?.items, SAMPLE_PARTNERS)} loading={providers.loading() && !providers.data()} />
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
