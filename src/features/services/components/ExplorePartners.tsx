import { img } from '@/core/assets/image-map'
import { For, Show } from 'solid-js'
import { useStack } from 'oniva-design'
import LinkButton from '@/shared/ui/LinkButton'
import Skeleton from '@/shared/ui/Skeleton'
import Star from '@/shared/ui/Star'
import { routes } from '@/app/routes'
import { t } from '@/core/i18n/i18n'
import type { Partner } from '@/shared/partners/types'
import PartnerRow from '@/shared/partners/PartnerRow'
import InitialsAvatar from '@/shared/ui/InitialsAvatar'

const rankBronze = img('SERVICES_PARTNER_RANK_BRONZE_M')
const rankGold = img('SERVICES_PARTNER_RANK_GOLD_M')
const rankSilver = img('SERVICES_PARTNER_RANK_SILVER_M')
import '@/features/services/services.css'

/** Số đối tác hiện ở danh sách trên tab; xem thêm ở màn Đối tác. */
const LIST_COUNT = 4

/** Vương miện cho hạng 1, 2, 3; từ hạng 4 hiện số. */
const RANK_CROWNS = [rankGold, rankSilver, rankBronze]

/** Thẻ đối tác nổi bật: avatar viền màu theo hạng, số hạng, tên, sao và lượt đánh giá. */
function FeaturedCard(p: { partner: Partner; rank: number }) {
  const link = useStack().link(() => routes.partnerDetail(p.partner.id))
  const name = () => p.partner.name || t('PARTNER_DEFAULT_NAME_M')
  return (
    <button type="button" class={`services-ex-featured is-rank-${p.rank}`} onPointerDown={link.onPressStart} onClick={link.onClick}>
      <span class="services-ex-featured-ring">
        <InitialsAvatar class="services-ex-featured-avatar" src={p.partner.avatar} name={name()} tone={p.rank - 1} />
        <Show when={RANK_CROWNS[p.rank - 1]} fallback={<span class="services-ex-featured-rank">{p.rank}</span>}>
          {(crown) => <img class="services-ex-featured-crown" src={crown()} alt={`Top ${p.rank}`} draggable={false} />}
        </Show>
      </span>
      <span class="services-ex-featured-name">{name()}</span>
      <span class="services-ex-rating">
        <Star />
        <b>{p.partner.rating.toFixed(1)}</b>
        <span>({p.partner.reviewCount.toLocaleString('vi-VN')})</span>
      </span>
    </button>
  )
}

/** Đối tác nổi bật: một hàng thẻ cuộn ngang. */
export function FeaturedPartners(p: { partners: Partner[]; loading: boolean }) {
  return (
    <section class="services-ex-block">
      <h2 class="services-ex-block-title">{t('SERVICES_TOP_PARTNERS_TITLE_M')}</h2>
      <Show when={!p.loading} fallback={<Skeleton height="150px" />}>
        <div class="services-ex-scroll">
          <For each={p.partners}>{(x, i) => <FeaturedCard partner={x} rank={i() + 1} />}</For>
        </div>
      </Show>
    </section>
  )
}

/** Đối tác cung cấp dịch vụ: vài đối tác đầu + "Xem tất cả". */
export function ProviderPartners(p: { partners: Partner[]; loading: boolean; categoryId?: string }) {
  return (
    <section class="services-ex-block">
      <div class="services-ex-block-head">
        <h2 class="services-ex-block-title">{t('SERVICES_PARTNERS_TITLE_M')}</h2>
        <LinkButton to={() => routes.partnerServices({ categoryId: p.categoryId })}>{t('SERVICES_OFFERS_ALL_M')}</LinkButton>
      </div>
      <Show when={!p.loading} fallback={<Skeleton height="200px" />}>
        <div class="services-ex-providers">
          <For each={p.partners.slice(0, LIST_COUNT)}>{(x, i) => <PartnerRow partner={x} tone={i()} />}</For>
        </div>
      </Show>
    </section>
  )
}
