import { createSignal, For } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Chevron from '@/shared/ui/Chevron'
import CountryFlag from '@/shared/ui/CountryFlag'
import Icon from '@/shared/ui/Icon'
import TextField from '@/shared/ui/TextField'
import { COUNTRIES, findCountry } from '@/shared/phone/countries'
import { t } from '@/core/i18n/i18n'
import './phone-field.css'

/**
 * Ô số điện thoại có chọn mã vùng: cờ + mã (mặc định Việt Nam +84) đứng trước, bấm mở danh sách nước.
 * Nhãn nổi như TextField `floating`. `value` là số người dùng gõ (không gồm mã vùng), `country` là mã ISO (VN, LA…).
 *
 *   <PhoneField label="Số điện thoại" value={phone()} country={country()} onInput={setPhone} onCountryChange={setCountry} error={…} />
 */
export default function PhoneField(p: {
  label?: string
  value: string
  country: string
  error?: string
  disabled?: boolean
  onInput: (value: string) => void
  onCountryChange: (code: string) => void
  onEnter?: () => void
}) {
  const [open, setOpen] = createSignal(false)
  const current = () => findCountry(p.country)
  const pick = (code: string) => {
    p.onCountryChange(code)
    setOpen(false)
  }
  return (
    <>
      <TextField
        floating
        class="app-phone"
        label={p.label}
        type="tel"
        inputmode="tel"
        autocomplete="tel-national"
        enterkeyhint="next"
        clearable={false}
        disabled={p.disabled}
        value={p.value}
        error={p.error}
        onInput={p.onInput}
        onEnter={p.onEnter}
        left={
          <button
            type="button"
            class="app-phone-country"
            data-oniva-picker
            disabled={p.disabled}
            aria-haspopup="dialog"
            aria-label={t('PHONE_CHOOSE_COUNTRY_M')}
            onClick={() => setOpen(true)}
          >
            <CountryFlag code={current().code} />
            <span class="app-phone-dial">{current().dial}</span>
            <Chevron dir="down" size={14} />
          </button>
        }
      />
      <BottomSheet visible={open()} title={t('PHONE_CHOOSE_COUNTRY_M')} fitContent onClose={() => setOpen(false)}>
        <ul class="app-phone-list" role="listbox">
          <For each={COUNTRIES}>
            {(c) => (
              <li>
                <button
                  type="button"
                  class="app-phone-row"
                  role="option"
                  aria-selected={c.code === p.country}
                  classList={{ 'is-selected': c.code === p.country }}
                  onClick={() => pick(c.code)}
                >
                  <CountryFlag code={c.code} width={28} />
                  <span class="app-phone-row-name">{t(`COUNTRY_${c.code}_M`)}</span>
                  <span class="app-phone-row-dial">{c.dial}</span>
                  <span class="app-phone-row-check">{c.code === p.country ? <Icon name="check" size={18} color="currentColor" /> : null}</span>
                </button>
              </li>
            )}
          </For>
        </ul>
      </BottomSheet>
    </>
  )
}
