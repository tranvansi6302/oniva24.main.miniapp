import { For, Match, Show, Switch } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import Button from '@/shared/ui/Button'
import EmptyState from '@/shared/ui/EmptyState'
import InitialsAvatar from '@/shared/ui/InitialsAvatar'
import ProfileHero from '@/shared/ui/ProfileHero'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import ReviewList from '@/shared/partners/ReviewList'
import { t } from '@/core/i18n/i18n'
import { PARTNER_DETAIL_STALE_MS, partnerDetailKey } from '@/features/partner/api'
import { loadPartnerDetail } from '@/features/partner/sample-detail'
import type { PartnerDetail } from '@/features/partner/types'
import PartnerDetailSkeleton from '@/features/partner/components/PartnerDetailSkeleton'
import PartnerServiceRow from '@/features/partner/components/PartnerServiceRow'
import PartnerStats from '@/features/partner/components/PartnerStats'
import '@/shared/styles/screen.css'
import '@/features/partner/partner.css'

/** Hồ sơ đối tác: đầu trang, số liệu, giới thiệu, toàn bộ dịch vụ, đánh giá. */
export default function PartnerDetailScreen(p: { id: string }) {
  const partner = createQuery(
    () => partnerDetailKey(p.id),
    () => loadPartnerDetail(p.id),
    { staleMs: PARTNER_DETAIL_STALE_MS },
  )

  return (
    <PullToRefresh sources={[partner]}>
      <Switch fallback={<PartnerDetailSkeleton />}>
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
        <Match when={partner.data()}>{(d) => <PartnerProfileView detail={d()} />}</Match>
      </Switch>
    </PullToRefresh>
  )
}

function PartnerProfileView(p: { detail: PartnerDetail }) {
  const name = () => p.detail.name || t('PARTNER_DEFAULT_NAME_M')
  const sub = () => [p.detail.location, p.detail.workingHours].filter(Boolean).join(' · ')

  return (
    <div class="partner-detail">
      <ProfileHero title={name()} sub={sub()}>
        <InitialsAvatar class="partner-hero-avatar" src={p.detail.avatar} name={name()} />
      </ProfileHero>

      <div class="screen-blocks partner-detail-body">
        <div class="partner-summary">
          <PartnerStats detail={p.detail} />
        </div>

        <Show when={p.detail.biography}>
          <section>
            <h2 class="screen-section-title">{t('PARTNER_ABOUT_M')}</h2>
            <p class="partner-bio">{p.detail.biography}</p>
          </section>
        </Show>

        <section>
          <h2 class="screen-section-title">{t('PARTNER_SERVICES_M')}</h2>
          <Show
            when={p.detail.services.length}
            fallback={
              <div class="partner-empty-box">
                <p class="partner-state-text">{t('PARTNER_SERVICES_EMPTY_M')}</p>
              </div>
            }
          >
            <div class="partner-services">
              <For each={p.detail.services}>{(s) => <PartnerServiceRow service={s} />}</For>
            </div>
          </Show>
        </section>

        <Show when={p.detail.reviews?.length}>
          <section>
            <h2 class="screen-section-title">{t('PARTNER_REVIEWS_TITLE_M')}</h2>
            <ReviewList reviews={p.detail.reviews ?? []} />
          </section>
        </Show>
      </div>
    </div>
  )
}
