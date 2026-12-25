import { createSignal, For, Show } from 'solid-js'
import CircleDot from 'lucide-solid/icons/circle-dot'
import MapPin from 'lucide-solid/icons/map-pin'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import { bannerImage } from '@/features/market/banner'
import { createContactForm } from '@/features/market/contact-form'
import ContactFields from '@/features/market/components/ContactFields'
import PlaceRow from '@/features/market/components/PlaceRow'
import RequestDone from '@/features/market/components/RequestDone'
import { estimateFare, VEHICLES, type TripMode } from '@/features/market/trip'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import { NEARBY_PLACES, SAVED_PLACES } from '@/shared/market/location'
import { formatVnd } from '@/shared/market/requests'
import Button from '@/shared/ui/Button'
import FormSheet from '@/shared/ui/FormSheet'
import Img from '@/shared/ui/Img'
import ItemArt from '@/shared/ui/ItemArt'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import TextField from '@/shared/ui/TextField'
import '@/shared/styles/screen.css'
import '@/features/market/market.css'

const PLACES = [...SAVED_PLACES, ...NEARBY_PLACES]

/** Đặt xe / giao hàng: điểm đi, điểm đến, lịch sử địa điểm, banner; bấm đặt thì sheet chọn loại xe / kiểu giao (kèm giá) và điền liên hệ. */
export default function TripScreen(p: { mode: string }) {
  const mode = (): TripMode => (p.mode === 'delivery' ? 'delivery' : 'ride')
  const form = createContactForm()
  const [from, setFrom] = createSignal(t('MARKET_TRIP_HERE_M'))
  const [to, setTo] = createSignal('')
  const [open, setOpen] = createSignal(false)
  const [vehicleId, setVehicleId] = createSignal('')
  /** Chưa chọn thì lấy loại đầu tiên. */
  const chosen = () => VEHICLES[mode()].find((v) => v.id === vehicleId()) ?? VEHICLES[mode()][0]!
  const ready = () => !!from().trim() && !!to().trim()

  const requireLogin = useRequireLogin()
  /** Phải đăng nhập mới đặt được. */
  const order = () => {
    if (requireLogin(undefined, () => setOpen(true))) setOpen(true)
  }

  const send = async () => {
    await form.submit({
      kind: mode(),
      icon: chosen().icon,
      title: `${t(`MARKET_TRIP_${mode().toUpperCase()}_M`)} · ${t(chosen().nameKey)}`,
      address: `${from().trim()} → ${to().trim()}`,
      note: `${t('MARKET_TOTAL_M')}: ${formatVnd(estimateFare(chosen(), to()))}`,
    })
    if (form.done()) setOpen(false)
  }

  return (
    <Show when={!form.done()} fallback={<RequestDone request={form.done()!} />}>
      <div class="market-page market-trip">
        <ScreenHeader image={img(mode() === 'ride' ? 'MARKET_HEADER_RIDE_M' : 'MARKET_HEADER_DELIVERY_M')} title={t(`MARKET_TRIP_${mode().toUpperCase()}_M`)} />
        <div class="market-route">
          <div class="market-route-row">
            <CircleDot class="market-route-icon is-from" size={22} />
            <TextField floating class="market-route-field" label={t('MARKET_TRIP_FROM_M')} value={from()} onInput={setFrom} />
          </div>
          <div class="market-route-row">
            <MapPin class="market-route-icon is-to" size={22} />
            <TextField
              floating
              class="market-route-field"
              label={t(mode() === 'ride' ? 'MARKET_TRIP_PILL_RIDE_M' : 'MARKET_TRIP_PILL_DELIVERY_M')}
              value={to()}
              onInput={setTo}
            />
          </div>
        </div>

        <div class="market-blocks">
          <section class="market-block is-compact">
            <h2 class="screen-section-title">{t('MARKET_TRIP_HISTORY_M')}</h2>
            <For each={PLACES}>{(place) => <PlaceRow place={place} onPick={(x) => setTo(x.address)} />}</For>
          </section>

          <section class="market-block">
            <Img class="market-trip-banner" src={bannerImage(mode() === 'ride' ? 'RIDE' : 'DELIVERY')} alt="" eager />
          </section>
        </div>

        <div class="screen-footer is-bar">
          <Button size="large" class="market-footer-main" disabled={!ready()} onClick={order}>
            {t(ready() ? `MARKET_TRIP_${mode().toUpperCase()}_M` : 'MARKET_TRIP_PICK_TO_M')}
          </Button>
        </div>

        <FormSheet
          visible={open()}
          title={t(`MARKET_TRIP_${mode().toUpperCase()}_M`)}
          submitText={t('MARKET_SEND_M')}
          onClose={() => setOpen(false)}
          onSubmit={send}
        >
          <div class="market-sheet-vehicles">
            <h2 class="screen-section-title">{t(mode() === 'ride' ? 'MARKET_TRIP_VEHICLE_M' : 'MARKET_TRIP_SPEED_M')}</h2>
            <div class="market-vehicles">
              <For each={VEHICLES[mode()]}>
                {(v) => (
                  <button
                    type="button"
                    class="market-vehicle"
                    classList={{ 'is-on': chosen().id === v.id }}
                    aria-pressed={chosen().id === v.id}
                    onClick={() => setVehicleId(v.id)}
                  >
                    <Img class="market-vehicle-art" src={img(v.image)} alt="" eager fallback={<ItemArt class="market-vehicle-art" icon={v.icon} alt="" />} />
                    <span class="market-vehicle-text">
                      <span class="market-vehicle-name">{t(v.nameKey)}</span>
                      <span class="market-vehicle-hint">{t(v.hintKey)}</span>
                      <span class="market-vehicle-price">{formatVnd(estimateFare(v, to()))}</span>
                    </span>
                  </button>
                )}
              </For>
            </div>
          </div>
          <ContactFields kind={mode()} form={form} noteLabel={t(mode() === 'ride' ? 'MARKET_NOTE_M' : 'MARKET_TRIP_GOODS_M')} />
        </FormSheet>
      </div>
    </Show>
  )
}
