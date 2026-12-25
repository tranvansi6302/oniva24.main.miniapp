import { For } from 'solid-js'
import { t } from '@/core/i18n/i18n'
import type { QuickFilter } from '@/shared/market/data'
import type { MarketKind } from '@/shared/market/types'
import Chip from '@/shared/ui/Chip'
import '@/features/market/market.css'

const PRICE_FILTERS = [
  { id: '', key: 'MARKET_FILTER_POPULAR_M' },
  { id: 'low', key: 'MARKET_FILTER_LOW_M' },
  { id: 'high', key: 'MARKET_FILTER_HIGH_M' },
  { id: 'rating', key: 'MARKET_FILTER_RATING_M' },
] as const

const FILTERS = {
  ads: [
    { id: '', key: 'MARKET_ALL_M' },
    { id: 'priced', key: 'MARKET_FILTER_PRICED_M' },
    { id: 'deal', key: 'MARKET_FILTER_DEAL_M' },
  ],
  food: PRICE_FILTERS,
  ocop: PRICE_FILTERS,
  stay: PRICE_FILTERS,
  job: [
    { id: '', key: 'MARKET_ALL_M' },
    { id: 'hour', key: 'MARKET_FILTER_HOUR_M' },
    { id: 'month', key: 'MARKET_FILTER_MONTH_M' },
  ],
} as const

/** Tiêu đề danh sách, số kết quả và hàng chip lọc. */
export default function ListHeading(p: { kind: MarketKind; count: number; value: QuickFilter; onChange: (value: QuickFilter) => void }) {
  return (
    <div class="market-heading">
      <div class="market-heading-row">
        <h2 class="food-title">{t(`MARKET_LIST_${p.kind.toUpperCase()}_M`)}</h2>
        <span class="market-heading-count">
          {p.count} {t('MARKET_RESULTS_M')}
        </span>
      </div>
      <div class="market-chips">
        <For each={FILTERS[p.kind]}>
          {(f) => (
            <Chip on={p.value === f.id} aria-pressed={p.value === f.id} onClick={() => p.onChange(f.id)}>
              {t(f.key)}
            </Chip>
          )}
        </For>
      </div>
    </div>
  )
}
