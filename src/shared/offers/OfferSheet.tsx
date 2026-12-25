import { For, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import BottomSheet from '@/shared/ui/BottomSheet'
import Button from '@/shared/ui/Button'
import { routes } from '@/app/routes'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import Img from '@/shared/ui/Img'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import type { Offer, OfferKind } from '@/shared/offers/data'
import { isOfferSaved, saveOffer } from '@/shared/offers/saved'
import './OfferSheet.css'

/** "Dùng ngay" mở đúng chỗ đặt của mã. */
const USE_ROUTE: Record<OfferKind, () => ReturnType<typeof routes.services>> = {
  food: () => routes.marketList('food'),
  delivery: () => routes.trip('delivery'),
  stay: () => routes.marketList('stay'),
  ride: () => routes.trip('ride'),
}

/** Chi tiết một mã ưu đãi ; chưa nhận thì có nút nhận mã, nhận rồi thì nút dùng ngay (mở đúng màn đặt). `offer` rỗng = đóng. */
export default function OfferSheet(p: { offer?: Offer; onClose: () => void }) {
  // giữ mã cũ trong lúc sheet đang trượt xuống
  let last: Offer | undefined
  const shown = () => (last = p.offer ?? last)
  const requireLogin = useRequireLogin()
  /** Phải đăng nhập mới nhận được mã; đăng nhập xong nhận luôn. */
  const take = (code: string) => {
    if (requireLogin(p.onClose, () => saveOffer(code))) saveOffer(code)
  }

  return (
    <BottomSheet
      visible={!!p.offer}
      title={t('OFFER_SHEET_TITLE_M')}
      fitContent
      onClose={p.onClose}
      footer={
        <Show when={shown()}>
          {(o) => (
            <Show
              when={isOfferSaved(o().code)}
              fallback={
                <Button size="large" block onClick={() => take(o().code)}>
                  {t('OFFER_TAKE_M')}
                </Button>
              }
            >
              <Button size="large" block to={() => USE_ROUTE[o().kind]()} onClick={() => p.onClose()}>
                {t('OFFER_USE_NOW_M')}
              </Button>
            </Show>
          )}
        </Show>
      }
    >
      <Show when={shown()}>
        {(o) => (
          <div class="offers-sheet">
            <div class="offers-sheet-head">
              <Img
                class="offers-sheet-art"
                src={img(o().art)}
                eager
                fallback={
                  <span class="offers-sheet-img">
                    <Dynamic component={o().icon} size={22} stroke-width={1.75} aria-hidden="true" />
                  </span>
                }
              />
              <div class="offers-sheet-text">
                <span class="offers-sheet-title">{t(o().titleKey)}</span>
                <span class="offers-sheet-used">{t(o().conditionKey)}</span>
              </div>
            </div>
            <dl class="offers-sheet-info">
              <div class="offers-sheet-line">
                <dt>{t('OFFER_CODE_M')}</dt>
                <dd class="offers-sheet-code">{o().code}</dd>
              </div>
              <div class="offers-sheet-line">
                <dt>{t('OFFER_CONDITION_M')}</dt>
                <dd>{t(o().conditionKey)}</dd>
              </div>
              <div class="offers-sheet-line">
                <dt>{t('OFFER_EXPIRY_LABEL_M')}</dt>
                <dd>{o().expiry}</dd>
              </div>
            </dl>
            <div>
              <h3 class="offers-sheet-sub">{t('OFFER_HOW_TITLE_M')}</h3>
              <ul class="offers-sheet-how">
                <For each={['OFFER_HOW1_M', 'OFFER_HOW2_M', 'OFFER_HOW3_M']}>{(key) => <li>{t(key)}</li>}</For>
              </ul>
            </div>
          </div>
        )}
      </Show>
    </BottomSheet>
  )
}
