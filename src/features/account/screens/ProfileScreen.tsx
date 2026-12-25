import { createEffect, createMemo, createSignal, Match, on, Show, Switch } from 'solid-js'
import { img } from '@/core/assets/image-map'
import { createStore } from 'solid-js/store'
import { toast } from 'oniva-design'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import { callHostFn } from 'oniva-kit/native/host'
import { pickImage } from 'oniva-kit/native/image'
import Alert from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import DateField from '@/shared/ui/DateField'
import EmptyState from '@/shared/ui/EmptyState'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import ScreenHeader from '@/shared/ui/ScreenHeader'
import Select from '@/shared/ui/Select'
import TextField from '@/shared/ui/TextField'
import TextSkeleton from '@/shared/ui/TextSkeleton'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { getWard, WARD_STALE_MS } from '@/shared/locations/api'
import { getMyProfile, myProfileKey } from '@/shared/user/api'
import { toProfileBody, toProfileDraft, updateProfile, wardKey } from '@/features/account/api'
import AvatarPicker from '@/features/account/components/AvatarPicker'
import ProfileAddressFields from '@/features/account/components/ProfileAddressFields'
import ProfileContactFields from '@/features/account/components/ProfileContactFields'
import { markProfileChanged, onProfileChanged } from '@/features/account/state'
import type { AvatarDraft, ProfileDraft } from '@/features/account/types'
import { isValid, validateProfile, type FieldErrors } from '@/features/account/validation'
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

const EMPTY: ProfileDraft = { lastName: '', firstName: '', gender: '', birthDate: '', idCard: '', provinceId: '', wardId: '', address: '' }

/** Thông tin cá nhân: ảnh đại diện, SĐT / email (đổi qua màn riêng), họ tên, giới tính, ngày sinh, CCCD, địa chỉ. */
export default function ProfileScreen() {
  const profile = createQuery(myProfileKey, () => getMyProfile())
  onProfileChanged(() => profile.refetch())
  const profileWardId = () => profile.data()?.wardId
  // hồ sơ chỉ lưu phường: tra phường để biết tỉnh
  const ward = createQuery(
    () => !!profileWardId() && wardKey(profileWardId()!),
    () => getWard(profileWardId()!),
    { staleMs: WARD_STALE_MS },
  )
  const provinceOf = (wardId?: string) => (wardId && ward.data()?.id === wardId ? (ward.data()?.parentId ?? '') : '')
  const original = createMemo(() => {
    const p = profile.data()
    return p ? toProfileDraft(p, provinceOf(p.wardId)) : undefined
  })

  const [form, setForm] = createStore<ProfileDraft>({ ...EMPTY })
  const [avatar, setAvatar] = createSignal<AvatarDraft>({ src: '', changed: false })
  const [dirty, setDirty] = createSignal(false)
  const [errors, setErrors] = createSignal<FieldErrors<'birthDate' | 'idCard'>>({})
  const [avatarBusy, setAvatarBusy] = createSignal(false)
  const [saving, setSaving] = createSignal(false)
  const [pending, setPending] = createSignal<ReturnType<typeof toProfileBody>>(null)
  const [asking, setAsking] = createSignal(false)

  // hồ sơ tải xong / đổi trên server: điền lại form, trừ khi người dùng đang sửa dở
  createEffect(
    on(original, (o) => {
      if (!o || dirty()) return
      setForm({ ...o })
      setAvatar({ src: profile.data()?.avatar ?? '', changed: false })
    }),
  )
  // tra được tỉnh sau khi đã điền form: bổ sung tỉnh nếu phường chưa bị đổi
  createEffect(
    on(
      () => ward.data(),
      (w) => {
        if (w?.parentId && !form.provinceId && form.wardId === w.id) setForm('provinceId', w.parentId)
      },
    ),
  )

  const edit = (key: keyof ProfileDraft, value: string) => {
    setForm(key, value)
    setDirty(true)
    if (key === 'birthDate' || key === 'idCard') setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const pickAvatar = async () => {
    setAvatarBusy(true)
    try {
      const picked = await pickImage()
      if (!picked) return
      await withOverlayLoading(() => setAvatar({ src: picked.dataUrl, changed: true }))
      setDirty(true)
      toast('success', t('ACCOUNT_AVATAR_PICKED_M'))
    } catch (e) {
      toast('error', errorMessage(e, t('ACCOUNT_AVATAR_FAILED_M')))
    } finally {
      setAvatarBusy(false)
    }
  }

  /** Bỏ ảnh vừa chọn (chưa lưu), về lại ảnh đang có. */
  const undoAvatar = () => void withOverlayLoading(() => setAvatar({ src: profile.data()?.avatar ?? '', changed: false }))

  const save = async () => {
    const p = profile.data()
    const o = original()
    if (!p || !o) return toast('error', t('ACCOUNT_MISSING_USER_M'))
    const next = validateProfile(form)
    setErrors(next)
    if (!isValid(next)) return toast('error', t('ACCOUNT_INVALID_FORM_M'))
    const body = toProfileBody(p.id, form, o, avatar())
    if (!body) return toast('success', t('ACCOUNT_NO_CHANGES_M'))
    setPending(body)
    setAsking(true)
  }

  const commit = async () => {
    const body = pending()
    if (!body) return
    setSaving(true)
    try {
      await withOverlayLoading(async () => {
        await updateProfile(body)
        // SuperApp cập nhật lại tên / ảnh của nó; host treo thì thôi, không giữ màn
        await callHostFn(['refreshUserInfo'], {}, 1500)
      })
      setDirty(false)
      markProfileChanged()
      toast('success', t('ACCOUNT_PROFILE_SAVED_M'))
    } catch (e) {
      toast('error', t('ACCOUNT_PROFILE_SAVE_FAILED_M', { message: errorMessage(e) }))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <ScreenHeader class="account-profile-header" image={img('COMMON_HEADER_BG_M')} title={t('ACCOUNT_PROFILE_TITLE_M')}>
        <Show when={profile.data()}>
          {(p) => <AvatarPicker src={avatar().src} name={p().fullName} busy={avatarBusy()} picked={avatar().changed} onPick={pickAvatar} onUndo={undoAvatar} />}
        </Show>
      </ScreenHeader>
      <Switch fallback={<TextSkeleton blocks={3} />}>
        <Match when={profile.error()}>
          <div class="screen-state">
            <EmptyState
              icon="alert-triangle"
              title={t('ACCOUNT_PROFILE_LOAD_FAILED_M')}
              description={errorMessage(profile.error())}
              action={<Button onClick={() => profile.refetch()}>{t('COMMON_RETRY_M')}</Button>}
            />
          </div>
        </Match>
        <Match when={profile.data()}>
          {(p) => (
            <>
              <PullToRefresh sources={[profile]}>
                <div class="screen account-profile">
                  <section class="account-profile-section">
                    <h2 class="account-profile-heading">{t('ACCOUNT_PROFILE_DETAILS_M')}</h2>
                    <div class="account-row">
                      <TextField floating label={t('ACCOUNT_LAST_NAME_M')} value={form.lastName} onInput={(v) => edit('lastName', v)} />
                      <TextField floating label={t('ACCOUNT_FIRST_NAME_M')} value={form.firstName} onInput={(v) => edit('firstName', v)} />
                    </div>
                    <div class="account-row">
                      <Select
                        floating
                        label={t('ACCOUNT_GENDER_M')}
                        placeholder={t('ACCOUNT_GENDER_PLACEHOLDER_M')}
                        title={t('ACCOUNT_GENDER_PLACEHOLDER_M')}
                        options={[
                          { value: '0', label: t('ACCOUNT_GENDER_MALE_M') },
                          { value: '1', label: t('ACCOUNT_GENDER_FEMALE_M') },
                        ]}
                        value={form.gender}
                        onChange={(v) => edit('gender', String(v))}
                      />
                      <DateField
                        floating
                        label={t('ACCOUNT_BIRTH_DATE_M')}
                        placeholder={t('ACCOUNT_BIRTH_DATE_PLACEHOLDER_M')}
                        value={form.birthDate}
                        minYear={1900}
                        maxYear={new Date().getFullYear()}
                        error={errors().birthDate && t(errors().birthDate!)}
                        onChange={(v) => edit('birthDate', v)}
                      />
                    </div>
                    <TextField
                      floating
                      class="account-no-count"
                      label={t('ACCOUNT_ID_CARD_M')}
                      inputmode="numeric"
                      maxLength={12}
                      value={form.idCard}
                      error={errors().idCard && t(errors().idCard!)}
                      onInput={(v) => edit('idCard', v.replace(/\D/g, ''))}
                    />
                  </section>
                  <section class="account-profile-section">
                    <h2 class="account-profile-heading">{t('ACCOUNT_CONTACT_DETAILS_M')}</h2>
                    <ProfileContactFields phone={p().phone || p().customerCode} email={p().email} />
                  </section>
                  <section class="account-profile-section">
                    <h2 class="account-profile-heading">{t('ACCOUNT_ADDRESS_DETAILS_M')}</h2>
                    <ProfileAddressFields
                      provinceId={form.provinceId}
                      wardId={form.wardId}
                      address={form.address}
                      onProvince={(id) => {
                        edit('provinceId', id)
                        edit('wardId', '')
                      }}
                      onWard={(id) => edit('wardId', id)}
                      onAddress={(v) => edit('address', v)}
                    />
                  </section>
                </div>
              </PullToRefresh>
              <div class="screen-footer">
                <Button size="large" block gradient class="app-button-pill" disabled={saving()} onClick={save}>
                  {t('ACCOUNT_SAVE_CHANGES_M')}
                </Button>
              </div>
            </>
          )}
        </Match>
      </Switch>
      <Alert
        visible={asking()}
        title={t('ACCOUNT_SAVE_CONFIRM_M')}
        actions={[{ text: t('COMMON_CANCEL_M'), style: 'cancel' }, { text: t('COMMON_CONFIRM_M') }]}
        onAction={(index) => {
          setAsking(false)
          if (index === 1) void commit()
        }}
        onClose={() => setAsking(false)}
      />
    </>
  )
}
