import { img } from '@/core/assets/image-map'
import { Match, Show, Switch } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import { openExternal } from 'oniva-kit/native/native'
import { money } from 'oniva-kit/utils/money'
import Button from '@/shared/ui/Button'
import EmptyState from '@/shared/ui/EmptyState'
import HtmlContent from '@/shared/ui/HtmlContent'
import Img from '@/shared/ui/Img'
import ProfileHero from '@/shared/ui/ProfileHero'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import Skeleton from '@/shared/ui/Skeleton'
import Star from '@/shared/ui/Star'
import TextSkeleton from '@/shared/ui/TextSkeleton'
import ReviewList from '@/shared/partners/ReviewList'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import { serviceCatalogKey } from '@/shared/catalog/api'
import { featuredPhoto } from '@/shared/catalog/featured'
import { isSamplePartner } from '@/shared/partners/sample'
import { loadServiceView, type ServiceView } from '@/features/services/service-view'
import ServiceHighlights from '@/features/services/components/ServiceHighlights'

const defaultService = img('COMMON_SERVICE_DEFAULT_THUMB_M')
import '@/shared/styles/screen.css'
import '@/features/services/services.css'

/** Nội dung chi tiết đã có dữ liệu. */
function ServiceDetailBody(p: { id: string; service: ServiceView }) {
  // dịch vụ nổi bật: đầu trang dùng ảnh trên card (phủ kín vòng tròn) thay cho icon danh mục
  const photo = () => featuredPhoto(p.id)
  return (
    <>
      <ProfileHero title={p.service.name} sub={p.service.sub}>
        <Img
          src={photo() || p.service.icon || defaultService}
          class={photo() ? undefined : 'services-detail-icon'}
          alt={p.service.name}
          eager
          fallback={<img class="services-detail-icon" src={defaultService} alt="" draggable={false} />}
        />
      </ProfileHero>

      <div class="screen-blocks services-detail-blocks">
        <div class="services-detail-summary">
          <ServiceHighlights />
        </div>

        <Show when={p.service.intro}>
          <section>
            <h2 class="screen-section-title">{t('SERVICES_INTRO_TITLE_M')}</h2>
            <p class="services-detail-intro">{p.service.intro}</p>
          </section>
        </Show>

        <Show when={p.service.content}>
          <section>
            <h2 class="screen-section-title">{t('SERVICES_CONTENT_TITLE_M')}</h2>
            <HtmlContent html={p.service.content} onLink={openExternal} />
          </section>
        </Show>

        <section>
          <div class="screen-section-head">
            <h2 class="screen-section-title">{t('SERVICES_REVIEWS_TITLE_M')}</h2>
            <Show when={p.service.rating}>
              <span class="services-detail-score">
                <Star />
                {p.service.rating?.toFixed(1)}
              </span>
            </Show>
          </div>
          <Show when={p.service.reviews.length} fallback={<p class="services-detail-empty">{t('SERVICES_NO_REVIEWS_DESC_M')}</p>}>
            <ReviewList reviews={p.service.reviews} />
          </Show>
        </section>
      </div>
    </>
  )
}

/** Chi tiết một dịch vụ: đầu trang, điểm nổi bật, nội dung, đánh giá; chân màn có giá và nút Đặt lịch. */
export default function ServiceDetailScreen(p: { id: string }) {
  const service = createQuery(
    () => serviceCatalogKey(p.id) + ':view',
    () => loadServiceView(p.id),
  )
  const price = () => service.data()?.price

  return (
    <>
      <PullToRefresh sources={[service]}>
        <div class="services-detail">
          <Switch
            fallback={
              <div class="services-detail-body">
                <Skeleton height="120px" />
                <TextSkeleton blocks={1} />
              </div>
            }
          >
            <Match when={service.error()}>
              <div class="screen-state">
                <EmptyState
                  icon="alert-triangle"
                  title={t('SERVICES_NOT_FOUND_M')}
                  description={errorMessage(service.error())}
                  action={
                    <Button variant="tinted" onClick={() => service.refetch()}>
                      {t('COMMON_RETRY_M')}
                    </Button>
                  }
                />
              </div>
            </Match>
            <Match when={service.data()}>{(s) => <ServiceDetailBody id={p.id} service={s()} />}</Match>
          </Switch>
        </div>
      </PullToRefresh>
      <div class="screen-footer is-bar">
        <span class="screen-footer-info">
          <span class="screen-footer-label">{t('SERVICES_PRICE_LABEL_M')}</span>
          <span class="screen-footer-price">{price() ? money(price() ?? 0) : t('SERVICES_PRICE_CONTACT_M')}</span>
        </span>
        <Button size="large" block to={() => routes.booking(isSamplePartner(p.id) ? undefined : p.id)}>
          {t('SERVICES_BOOK_NOW_M')}
        </Button>
      </div>
    </>
  )
}
