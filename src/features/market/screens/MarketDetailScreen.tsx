import { createSignal, For, Show } from 'solid-js'
import Star from 'lucide-solid/icons/star'
import MapPin from 'lucide-solid/icons/map-pin'
import Check from 'lucide-solid/icons/check'
import { t } from '@/core/i18n/i18n'
import { createContactForm } from '@/features/market/contact-form'
import ContactFields from '@/features/market/components/ContactFields'
import QtyStepper from '@/features/market/components/QtyStepper'
import RequestDone from '@/features/market/components/RequestDone'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import { findMarket } from '@/shared/market/data'
import { deliveryPlace } from '@/shared/market/location'
import { formatVnd } from '@/shared/market/requests'
import type { MarketItem } from '@/shared/market/types'
import Button from '@/shared/ui/Button'
import DateField from '@/shared/ui/DateField'
import EmptyState from '@/shared/ui/EmptyState'
import FormSheet from '@/shared/ui/FormSheet'
import ItemArt from '@/shared/ui/ItemArt'
import '@/shared/styles/screen.css'
import '@/features/market/market.css'

/** Phí giao tạm tính cho đồ ăn và hàng OCOP (ONIVA24 xác nhận lại khi gọi). */
const SHIP_FEE = 15000

function Detail(p: { item: MarketItem }) {
  const kind = () => p.item.kind
  const needAddress = () => kind() === 'food' || kind() === 'ocop'
  const form = createContactForm({
    needAddress: () => needAddress(),
    address: kind() === 'food' ? deliveryPlace().address : '',
  })
  const [open, setOpen] = createSignal(false)
  const [cart, setCart] = createSignal<Record<string, number>>({})
  const [qty, setQty] = createSignal(1)
  const [date, setDate] = createSignal('')

  /** Các món đã chọn kèm số lượng. */
  const lines = () => (p.item.menu ?? []).map((d) => ({ ...d, qty: cart()[d.id] ?? 0 })).filter((d) => d.qty > 0)
  const count = () => lines().reduce((n, d) => n + d.qty, 0)
  const total = () => {
    if (kind() === 'food') return lines().reduce((s, d) => s + d.price * d.qty, 0)
    return (p.item.amount ?? 0) * (kind() === 'ads' ? 1 : qty())
  }

  const action = () => t(`MARKET_ACTION_${kind().toUpperCase()}_M`)
  const footerNote = () => {
    if (kind() === 'food') return count() ? `${t('MARKET_CART_COUNT_M', { n: count() })} · ${formatVnd(total())}` : t('MARKET_CART_EMPTY_M')
    if (kind() === 'ocop' || kind() === 'stay') return formatVnd(total())
    return p.item.price
  }

  const orderNote = () => {
    if (kind() === 'food')
      return `${lines()
        .map((d) => `${d.name} x${d.qty}`)
        .join(', ')}. ${t('MARKET_TOTAL_M')}: ${formatVnd(total() + SHIP_FEE)}`
    if (kind() === 'ocop') return `${t('MARKET_QTY_M')}: ${qty()}. ${t('MARKET_TOTAL_M')}: ${formatVnd(total() + SHIP_FEE)}`
    if (kind() === 'stay') return `${t('MARKET_NIGHTS_M')}: ${qty()}. ${t('MARKET_TOTAL_M')}: ${formatVnd(total())}`
    return ''
  }

  const requireLogin = useRequireLogin()
  /** Phải đăng nhập mới đặt được. */
  const order = () => {
    if (requireLogin(undefined, () => setOpen(true))) setOpen(true)
  }

  const send = async () => {
    await form.submit({
      kind: kind(),
      title: `${action()} · ${p.item.title}`,
      image: p.item.image,
      icon: p.item.icon,
      address: needAddress() ? form.address() : p.item.place,
      date: date() || undefined,
      note: orderNote(),
    })
    if (form.done()) setOpen(false)
  }

  return (
    <Show when={!form.done()} fallback={<RequestDone request={form.done()!} />}>
      <div class="market-page">
        <ItemArt class="market-hero app-top-art app-top-art-bleed" image={p.item.image} icon={p.item.icon} alt={p.item.title} />
        <div class="market-blocks">
          <div class="market-block">
            <div class="market-head">
              <h1 class="market-title">{p.item.title}</h1>
              <Show when={p.item.by !== p.item.title}>
                <span class="market-row-by">{p.item.by}</span>
              </Show>
              <span class="market-row-meta">
                <Show when={p.item.rating}>
                  <span class="market-rating">
                    <Star size={14} fill="currentColor" />
                    {p.item.rating}
                  </span>
                </Show>
                <span class="market-row-place">
                  <MapPin size={14} />
                  {p.item.place}
                </span>
              </span>
              <span class="market-price is-large">{p.item.price}</span>
            </div>

            <ul class="market-facts">
              <For each={p.item.facts}>
                {(f) => (
                  <li class="market-fact">
                    <Check size={14} />
                    {f}
                  </li>
                )}
              </For>
            </ul>

            <p class="market-desc">{p.item.desc}</p>
          </div>

          <Show when={p.item.menu}>
            <section class="market-block">
              <h2 class="screen-section-title">{t('MARKET_MENU_M')}</h2>
              <For each={p.item.menu}>
                {(d) => (
                  <div class="market-dish">
                    <ItemArt class="market-dish-art" icon={d.icon} alt={d.name} />
                    <span class="market-row-body">
                      <span class="market-row-title">{d.name}</span>
                      <span class="market-price">{formatVnd(d.price)}</span>
                    </span>
                    <QtyStepper value={cart()[d.id] ?? 0} onChange={(n) => setCart((c) => ({ ...c, [d.id]: n }))} />
                  </div>
                )}
              </For>
            </section>
          </Show>

          <Show when={kind() === 'ocop' || kind() === 'stay'}>
            <div class="market-block">
              <div class="market-line">
                <span>{t(kind() === 'stay' ? 'MARKET_NIGHTS_M' : 'MARKET_QTY_M')}</span>
                <QtyStepper value={qty()} min={1} onChange={setQty} />
              </div>
              <Show when={kind() === 'stay'}>
                <DateField label={t('MARKET_CHECKIN_M')} value={date()} onChange={setDate} />
              </Show>
            </div>
          </Show>
        </div>

        <div class="screen-footer is-bar">
          <span class="market-footer-note">{footerNote()}</span>
          <Button size="large" class="market-footer-main" disabled={(kind() === 'food' && !count()) || (kind() === 'stay' && !date())} onClick={order}>
            {kind() === 'stay' && !date() ? t('MARKET_PICK_CHECKIN_M') : action()}
          </Button>
        </div>

        <FormSheet visible={open()} title={action()} submitText={t('MARKET_SEND_M')} onClose={() => setOpen(false)} onSubmit={send}>
          <Show when={needAddress()}>
            <div class="market-line">
              <span>
                {t('MARKET_TOTAL_M')} ({t('MARKET_SHIP_FEE_M', { fee: formatVnd(SHIP_FEE) })})
              </span>
              <span class="market-price">{formatVnd(total() + SHIP_FEE)}</span>
            </div>
          </Show>
          <ContactFields kind={kind()} form={form} address={needAddress() ? t('MARKET_DELIVERY_ADDRESS_M') : undefined} />
        </FormSheet>
      </div>
    </Show>
  )
}

/** Chi tiết một mục: tin rao vặt, quán ăn (chọn món), sản phẩm OCOP, chỗ ở, việc làm; gửi yêu cầu bằng form trong sheet. */
export default function MarketDetailScreen(p: { id: string }) {
  return (
    <Show
      when={findMarket(p.id)}
      keyed
      fallback={
        <div class="screen-state">
          <EmptyState icon="search" title={t('MARKET_EMPTY_M')} />
        </div>
      }
    >
      {(item) => <Detail item={item} />}
    </Show>
  )
}
