import { createEffect, createMemo, createSignal, on } from 'solid-js'
import { toast } from 'oniva-design'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { createAddress, updateAddress } from '@/shared/addresses/api'
import type { UserAddress, UserAddressInput } from '@/shared/addresses/types'
import { listProvinces, listWards, provincesKey, WARD_STALE_MS, wardsKey } from '@/shared/locations/api'
import FormSheet from '@/shared/ui/FormSheet'
import Select from '@/shared/ui/Select'
import TextField from '@/shared/ui/TextField'
import Toggle from '@/shared/ui/Toggle'
import './addresses.css'

type Errors = Partial<Record<'province' | 'ward' | 'detail', string>>

/**
 * Thêm / sửa một địa chỉ trong sổ địa chỉ (Sổ địa chỉ của Tài khoản, chọn địa chỉ khi Đặt lịch).
 * `address` có giá trị = sửa. Lưu xong gọi `onSaved` rồi tự đóng.
 */
export default function AddressFormSheet(p: { visible: boolean; userId: string; address?: UserAddress; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = createSignal('')
  const [note, setNote] = createSignal('')
  const [detail, setDetail] = createSignal('')
  const [provinceId, setProvinceId] = createSignal('')
  const [wardId, setWardId] = createSignal('')
  const [isDefault, setIsDefault] = createSignal(false)
  const [coords, setCoords] = createSignal<{ latitude?: number; longitude?: number }>({})
  const [errors, setErrors] = createSignal<Errors>({})

  // mở sheet: điền lại theo địa chỉ đang sửa (hoặc để trống khi thêm mới)
  createEffect(
    on(
      () => p.visible,
      (open) => {
        if (!open) return
        const a = p.address
        setName(a?.name ?? '')
        setNote(a?.note ?? '')
        setDetail(a?.detail ?? '')
        setProvinceId(a?.provinceId ?? '')
        setWardId(a?.wardId ?? '')
        setIsDefault(a?.isDefault ?? false)
        setCoords({ latitude: a?.latitude, longitude: a?.longitude })
        setErrors({})
      },
    ),
  )

  const provinces = createQuery(
    () => p.visible && provincesKey(),
    () => listProvinces(),
    { staleMs: WARD_STALE_MS },
  )
  const wards = createQuery(
    () => p.visible && !!provinceId() && wardsKey(provinceId()),
    () => listWards(provinceId()),
    { staleMs: WARD_STALE_MS },
  )
  const provinceOptions = createMemo(() => (provinces.data() ?? []).map((x) => ({ value: x.id, label: x.name })))
  const wardOptions = createMemo(() => (wards.data() ?? []).map((x) => ({ value: x.id, label: x.name })))

  const validate = (): boolean => {
    const next: Errors = {
      province: provinceId() ? undefined : t('ADDRESSES_PROVINCE_REQUIRED_M'),
      ward: wardId() ? undefined : t('ADDRESSES_WARD_REQUIRED_M'),
      detail: detail().trim() ? undefined : t('ADDRESSES_DETAIL_REQUIRED_M'),
    }
    setErrors(next)
    return !next.province && !next.ward && !next.detail
  }

  const submit = async () => {
    if (!validate()) return
    const input: UserAddressInput = { name: name(), note: note(), detail: detail(), wardId: wardId(), isDefault: isDefault(), ...coords() }
    const editing = p.address
    try {
      await withOverlayLoading(() => (editing ? updateAddress(p.userId, editing.id, input) : createAddress(p.userId, input)))
      toast('success', t(editing ? 'ADDRESSES_UPDATED_M' : 'ADDRESSES_CREATED_M'))
      p.onSaved()
      p.onClose()
    } catch (e) {
      toast('error', errorMessage(e, t('ADDRESSES_SAVE_FAILED_M')))
    }
  }

  return (
    <FormSheet visible={p.visible} title={t(p.address ? 'ADDRESSES_EDIT_TITLE_M' : 'ADDRESSES_ADD_TITLE_M')} onClose={p.onClose} onSubmit={submit}>
      <TextField floating label={t('ADDRESSES_NAME_M')} value={name()} onInput={setName} />
      <Select
        floating
        label={t('ADDRESSES_PROVINCE_M')}
        placeholder={t('ADDRESSES_PROVINCE_PLACEHOLDER_M')}
        title={t('ADDRESSES_PROVINCE_M')}
        mode="sheet"
        searchable
        options={provinceOptions()}
        value={provinceId()}
        error={errors().province}
        onChange={(v) => {
          setProvinceId(String(v))
          setWardId('')
          setErrors((e) => ({ ...e, province: undefined }))
        }}
      />
      <Select
        floating
        label={t('ADDRESSES_WARD_M')}
        placeholder={
          provinceId() ? t(wards.loading() && !wards.data() ? 'ADDRESSES_WARD_LOADING_M' : 'ADDRESSES_WARD_PLACEHOLDER_M') : t('ADDRESSES_WARD_DISABLED_M')
        }
        title={t('ADDRESSES_WARD_M')}
        mode="sheet"
        searchable
        disabled={!provinceId()}
        options={wardOptions()}
        value={wardId()}
        error={errors().ward}
        onChange={(v) => {
          setWardId(String(v))
          setErrors((e) => ({ ...e, ward: undefined }))
        }}
      />
      <div class="addresses-form-detail">
        <TextField
          floating
          label={t('ADDRESSES_DETAIL_M')}
          class="is-compact"
          multiline
          rows={2}
          value={detail()}
          error={errors().detail}
          onInput={(v) => {
            setDetail(v)
            setErrors((e) => ({ ...e, detail: undefined }))
          }}
        />
      </div>
      <TextField floating class="is-compact" label={t('ADDRESSES_NOTE_M')} multiline rows={2} value={note()} onInput={setNote} />
      <label class="addresses-form-default">
        <span>{t('ADDRESSES_SET_DEFAULT_M')}</span>
        <Toggle checked={isDefault()} onChange={setIsDefault} />
      </label>
    </FormSheet>
  )
}
