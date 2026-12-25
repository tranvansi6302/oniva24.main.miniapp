import { createSignal, For, Show } from 'solid-js'
import BottomSheet from './BottomSheet'
import Button from './Button'
import DatePicker from './DatePicker'
import SegmentedControl from './SegmentedControl'
import { t } from '@/core/i18n/i18n'
import Chevron from './Chevron'
import Icon from './Icon'
import './period-filter.css'
import IconButton from './IconButton'
import Card from './Card'

export type PeriodType = 'ALL' | 'MONTH' | 'QUARTER' | 'YEAR' | 'CUSTOM'
export type Period = { type: PeriodType; year: number; month: number; quarter: number; from?: string; to?: string }

const MIN_YEAR = 2025
const pad = (n: number) => String(n).padStart(2, '0')
export const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
const showYmd = (s?: string) => (s ? s.split('-').reverse().join('/') : '')

export const currentPeriod = (): Period => {
  const now = new Date()
  return { type: 'MONTH', year: now.getFullYear(), month: now.getMonth() + 1, quarter: Math.floor(now.getMonth() / 3) + 1, from: toYmd(now), to: toYmd(now) }
}

/** Khoảng ngày của kỳ; `null` = toàn bộ thời gian. */
export const periodRange = (p: Period): { from: Date; to: Date } | null => {
  if (p.type === 'ALL') return null
  if (p.type === 'YEAR') return { from: new Date(p.year, 0, 1), to: new Date(p.year, 11, 31) }
  if (p.type === 'QUARTER') return { from: new Date(p.year, (p.quarter - 1) * 3, 1), to: new Date(p.year, p.quarter * 3, 0) }
  if (p.type === 'CUSTOM') {
    const from = p.from ? fromYmd(p.from) : new Date()
    return { from, to: p.to ? fromYmd(p.to) : from }
  }
  return { from: new Date(p.year, p.month - 1, 1), to: new Date(p.year, p.month, 0) }
}

export const periodLabel = (p: Period, monthPrefix?: string) => {
  const month = monthPrefix ?? t('PERIOD_MONTH_M')
  const year = t('PERIOD_YEAR_M')
  if (p.type === 'ALL') return t('PERIOD_ALL_TIME_M')
  if (p.type === 'YEAR') return `${year} ${p.year}`
  if (p.type === 'QUARTER') return `${t('PERIOD_QUARTER_M')} ${p.quarter}/${p.year}`
  if (p.type === 'CUSTOM') return `${showYmd(p.from)} - ${showYmd(p.to)}`
  return `${month} ${p.month}/${p.year}`
}

/**
 * Nút hiện kỳ đang lọc + sheet chọn (cùng logic `PeriodFilter` của app gốc): Tất cả / Tháng / Quý /
 * Năm / Tùy chọn. Sửa trên bản nháp, chỉ đổi kỳ khi bấm Áp dụng. Không cho chọn tương lai.
 */
export default function PeriodFilter(p: {
  value: Period
  onChange: (v: Period) => void
  tabs?: PeriodType[]
  monthPrefix?: string
  accent?: string
  class?: string
  iconOnly?: boolean
}) {
  const tabs = () => p.tabs ?? (['ALL', 'MONTH', 'YEAR', 'CUSTOM'] as PeriodType[])
  const [open, setOpen] = createSignal(false)
  // bản nháp bắt đầu từ giá trị lúc dựng, mỗi lần mở sheet lại chép từ p.value
  // eslint-disable-next-line solid/reactivity
  const [draft, setDraft] = createSignal(p.value)
  const [picking, setPicking] = createSignal<'from' | 'to' | null>(null)
  const [pickValue, setPickValue] = createSignal('')
  const patch = (x: Partial<Period>) => setDraft({ ...draft(), ...x })

  const now = new Date()
  const thisYear = now.getFullYear()
  const today = toYmd(now)
  const accent = () => p.accent ?? 'var(--app-primary)'
  const TAB_LABEL = (x: PeriodType) =>
    x === 'ALL'
      ? t('PERIOD_ALL_M')
      : x === 'MONTH'
        ? t('PERIOD_MONTH_M')
        : x === 'QUARTER'
          ? t('PERIOD_QUARTER_M')
          : x === 'YEAR'
            ? t('PERIOD_YEAR_M')
            : t('PERIOD_CUSTOM_M')

  const YearStepper = () => (
    <div class="pf-year">
      <IconButton variant="fill" aria-label={t('PERIOD_PREV_YEAR_M')} disabled={draft().year <= MIN_YEAR} onClick={() => patch({ year: draft().year - 1 })}>
        <Chevron dir="left" size={16} />
      </IconButton>
      <span>
        {t('PERIOD_YEAR_M')} {draft().year}
      </span>
      <IconButton
        variant="fill"
        aria-label={t('PERIOD_NEXT_YEAR_M')}
        disabled={draft().year >= thisYear}
        onClick={() => {
          const year = draft().year + 1
          patch({ year, month: year === thisYear ? Math.min(draft().month, now.getMonth() + 1) : draft().month })
        }}
      >
        <Chevron dir="right" size={16} />
      </IconButton>
    </div>
  )

  const preset = (days: number) => {
    const from = new Date()
    from.setDate(from.getDate() - days + 1)
    patch({ from: toYmd(from), to: today })
  }
  const confirmDate = () => {
    const v = pickValue() > today ? today : pickValue()
    const d = draft()
    if (picking() === 'from') patch({ from: v, to: (d.to ?? today) < v ? v : d.to })
    else patch({ to: v, from: (d.from ?? v) > v ? v : d.from })
    setPicking(null)
  }

  return (
    <>
      <button
        type="button"
        class={`pf-btn ${p.class ?? ''}`}
        classList={{ 'is-icon': p.iconOnly }}
        aria-label={t('PERIOD_TITLE_M')}
        onClick={() => {
          setDraft({ ...p.value, from: p.value.from ?? today, to: p.value.to ?? today })
          setOpen(true)
        }}
      >
        <Icon name="calendar" size={16} color="currentColor" />
        <Show when={!p.iconOnly}>
          <span>{periodLabel(p.value, p.monthPrefix)}</span>
          <Chevron dir="down" size={16} />
        </Show>
      </button>

      <BottomSheet visible={open()} onClose={() => setOpen(false)} title={t('PERIOD_TITLE_M')} fitContent>
        <div class="pf-sheet" style={{ '--pf-accent': accent() }}>
          <Show when={tabs().length > 1}>
            <SegmentedControl items={tabs().map(TAB_LABEL)} value={Math.max(0, tabs().indexOf(draft().type))} onChange={(i) => patch({ type: tabs()[i]! })} />
          </Show>
          <div class="pf-body">
            <Show when={draft().type === 'ALL'}>
              <p class="pf-all">{t('PERIOD_ALL_DESC_M')}</p>
            </Show>
            <Show when={draft().type === 'MONTH'}>
              <YearStepper />
              <div class="pf-grid is-4">
                <For each={Array.from({ length: 12 }, (_, i) => i + 1)}>
                  {(m) => (
                    <button
                      type="button"
                      classList={{ 'is-on': draft().month === m }}
                      disabled={draft().year === thisYear && m > now.getMonth() + 1}
                      onClick={() => patch({ month: m })}
                    >
                      {p.monthPrefix ?? t('PERIOD_MONTH_M')} {m}
                    </button>
                  )}
                </For>
              </div>
            </Show>
            <Show when={draft().type === 'QUARTER'}>
              <YearStepper />
              <div class="pf-grid is-2">
                <For each={[1, 2, 3, 4]}>
                  {(q) => (
                    <button type="button" classList={{ 'is-on': draft().quarter === q }} onClick={() => patch({ quarter: q })}>
                      {t('PERIOD_QUARTER_M')} {q}
                    </button>
                  )}
                </For>
              </div>
            </Show>
            <Show when={draft().type === 'YEAR'}>
              <div class="pf-grid is-3">
                <For each={Array.from({ length: Math.max(thisYear, MIN_YEAR) - MIN_YEAR + 1 }, (_, i) => Math.max(thisYear, MIN_YEAR) - i)}>
                  {(y) => (
                    <button type="button" classList={{ 'is-on': draft().year === y }} onClick={() => patch({ year: y })}>
                      {y}
                    </button>
                  )}
                </For>
              </div>
            </Show>
            <Show when={draft().type === 'CUSTOM'}>
              <div class="pf-presets">
                <button type="button" onClick={() => preset(7)}>
                  {t('PERIOD_LAST7_M')}
                </button>
                <button type="button" onClick={() => preset(30)}>
                  {t('PERIOD_LAST30_M')}
                </button>
                <button type="button" onClick={() => preset(90)}>
                  {t('PERIOD_LAST90_M')}
                </button>
              </div>
              <div class="pf-range">
                <For each={['from', 'to'] as const}>
                  {(f) => (
                    <div>
                      <span>{f === 'from' ? t('PERIOD_FROM_M') : t('PERIOD_TO_M')}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPickValue(draft()[f] ?? today)
                          setPicking(f)
                        }}
                      >
                        {showYmd(draft()[f]) || t('PERIOD_SELECT_DATE_M')}
                        <Icon name="calendar" size={14} color="currentColor" />
                      </button>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>
          <Card sub class="pf-preview">
            <Icon name="calendar" size={16} color="currentColor" />
            <span>
              {t('PERIOD_SHOWING_M')} <b>{periodLabel(draft(), p.monthPrefix)}</b>
            </span>
          </Card>
          <div class="app-actions">
            <Button variant="gray" size="large" onClick={() => setDraft(currentPeriod())}>
              {t('PERIOD_RESET_M')}
            </Button>
            <Button
              size="large"
              color={p.accent}
              onClick={() => {
                p.onChange(draft())
                setOpen(false)
              }}
            >
              {t('PERIOD_APPLY_M')}
            </Button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        visible={!!picking()}
        onClose={() => setPicking(null)}
        title={picking() === 'from' ? t('PERIOD_SELECT_START_M') : t('PERIOD_SELECT_END_M')}
        fitContent
      >
        <div class="pf-sheet">
          <DatePicker value={pickValue()} minYear={MIN_YEAR} maxYear={thisYear} onChange={setPickValue} />
          <Button block size="large" color={p.accent} onClick={confirmDate}>
            {t('COMMON_CONFIRM_M')}
          </Button>
        </div>
      </BottomSheet>
    </>
  )
}
