import { createMemo } from 'solid-js'
import { createQuery } from 'oniva-kit/cache/query'
import Select from '@/shared/ui/Select'
import TextField from '@/shared/ui/TextField'
import { t } from '@/core/i18n/i18n'
import { listProvinces, listWards, provincesKey, WARD_STALE_MS, wardsKey } from '@/shared/locations/api'
import '@/features/account/account.css'

/** Tỉnh / phường / địa chỉ chi tiết của hồ sơ. */
export default function ProfileAddressFields(p: {
  provinceId: string
  wardId: string
  address: string
  onProvince: (id: string) => void
  onWard: (id: string) => void
  onAddress: (value: string) => void
}) {
  const provinces = createQuery(provincesKey, () => listProvinces(), { staleMs: WARD_STALE_MS })
  const wards = createQuery(
    () => !!p.provinceId && wardsKey(p.provinceId),
    () => listWards(p.provinceId),
    { staleMs: WARD_STALE_MS },
  )
  const provinceOptions = createMemo(() => (provinces.data() ?? []).map((x) => ({ value: x.id, label: x.name })))
  const wardOptions = createMemo(() => (wards.data() ?? []).map((x) => ({ value: x.id, label: x.name })))

  const wardPlaceholder = () =>
    !p.provinceId ? t('ACCOUNT_WARD_DISABLED_M') : wards.loading() && !wards.data() ? t('ADDRESSES_WARD_LOADING_M') : t('ADDRESSES_WARD_PLACEHOLDER_M')

  return (
    <>
      <Select
        floating
        label={t('ADDRESSES_PROVINCE_M')}
        placeholder={t('ADDRESSES_PROVINCE_PLACEHOLDER_M')}
        title={t('ADDRESSES_PROVINCE_PLACEHOLDER_M')}
        mode="sheet"
        searchable
        options={provinceOptions()}
        value={p.provinceId}
        onChange={(v) => p.onProvince(String(v))}
      />
      <Select
        floating
        label={t('ADDRESSES_WARD_M')}
        placeholder={wardPlaceholder()}
        title={t('ADDRESSES_WARD_PLACEHOLDER_M')}
        mode="sheet"
        searchable
        disabled={!p.provinceId}
        options={wardOptions()}
        value={p.wardId}
        onChange={(v) => p.onWard(String(v))}
      />
      <div class="account-address">
        <TextField floating class="is-compact" label={t('ADDRESSES_DETAIL_M')} multiline rows={2} value={p.address} onInput={(v) => p.onAddress(v)} />
      </div>
    </>
  )
}
