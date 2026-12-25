import { createMemo, createSignal, For, Match, Show, Switch } from 'solid-js'
import { toast } from 'oniva-design'
import ImagePlus from 'lucide-solid/icons/image-plus'
import { pickImage } from 'oniva-kit/native/image'
import LinkButton from '@/shared/ui/LinkButton'
import Select from '@/shared/ui/Select'
import Skeleton from '@/shared/ui/Skeleton'
import TextField from '@/shared/ui/TextField'
import { t } from '@/core/i18n/i18n'
import BookingBlock from '@/features/booking/components/BookingBlock'
import BookingField from '@/features/booking/components/BookingField'
import ServicePickerSheet from '@/features/booking/components/ServicePickerSheet'
import type { BookingForm } from '@/features/booking/booking-form'

const NOTE_MAX = 500
const PHOTO_MAX = 3

/** Không tải được dịch vụ: chữ báo + Thử lại. */
const LoadFailed = (p: { onRetry: () => void }) => (
  <div class="booking-load-failed">
    <span>{t('BOOKING_SERVICE_LOAD_FAILED_M')}</span>
    <LinkButton onClick={() => p.onRetry()}>{t('COMMON_RETRY_M')}</LinkButton>
  </div>
)

/** Bước 1: chọn dịch vụ (mở từ chi tiết dịch vụ thì khoá đúng dịch vụ đó), mô tả tình trạng, ảnh. */
export default function ServiceStep(p: { form: BookingForm }) {
  const [picking, setPicking] = createSignal(false)
  const groupOptions = createMemo(() => (p.form.groups.data() ?? []).map((g) => ({ value: g.id, label: g.name })))

  const addPhoto = async () => {
    try {
      const img = await pickImage()
      if (img) p.form.setPhotos([...p.form.photos(), img.dataUrl])
    } catch {
      toast('error', t('BOOKING_PHOTO_FAILED_M'))
    }
  }

  return (
    <>
      <BookingBlock title={t('BOOKING_SERVICE_SELECT_M')}>
        <Show
          when={!p.form.fromDetail()}
          fallback={
            <Switch fallback={<Skeleton height="52px" />}>
              <Match when={p.form.detail.error()}>
                <LoadFailed onRetry={p.form.detail.refetch} />
              </Match>
              <Match when={p.form.service()}>
                {(s) => (
                  <div class="booking-field is-locked">
                    <span class="booking-field-label">{t('BOOKING_SERVICE_M')}</span>
                    <span class="booking-field-value">{s().name}</span>
                  </div>
                )}
              </Match>
            </Switch>
          }
        >
          <Switch fallback={<Skeleton height="96px" />}>
            <Match when={p.form.groups.error() || p.form.groups.data()?.length === 0}>
              <LoadFailed onRetry={p.form.groups.refetch} />
            </Match>
            <Match when={p.form.groups.data()}>
              <Select
                floating
                label={t('BOOKING_SERVICE_GROUP_M')}
                title={t('BOOKING_SERVICE_GROUP_M')}
                mode="sheet"
                options={groupOptions()}
                value={p.form.activeGroup()?.id ?? ''}
                placeholder={t('BOOKING_GROUP_PICK_M')}
                onChange={(v) => {
                  if (String(v) === p.form.activeGroup()?.id) return
                  p.form.selectCategory(String(v))
                  // đợi sheet nhóm đóng xong rồi mở danh sách dịch vụ của nhóm vừa chọn
                  setTimeout(() => setPicking(true), 300)
                }}
              />
              <BookingField
                label={t('BOOKING_SERVICE_M')}
                value={p.form.service()?.name ?? t(p.form.activeGroup() ? 'BOOKING_SERVICE_PICK_M' : 'BOOKING_GROUP_FIRST_M')}
                empty={!p.form.service()}
                picker
                onClick={() => (p.form.activeGroup() ? setPicking(true) : toast('info', t('BOOKING_GROUP_FIRST_M')))}
              />
            </Match>
          </Switch>
          <ServicePickerSheet
            visible={picking()}
            items={p.form.activeGroup()?.items ?? []}
            selectedId={p.form.service()?.id}
            onSelect={p.form.selectService}
            onClose={() => setPicking(false)}
          />
        </Show>
      </BookingBlock>

      <BookingBlock title={t('BOOKING_CONDITION_TITLE_M')}>
        <TextField
          multiline
          rows={4}
          maxLength={NOTE_MAX}
          placeholder={t('BOOKING_CONDITION_PLACEHOLDER_M')}
          value={p.form.conditionNote()}
          onInput={p.form.setConditionNote}
        />
        <p class="booking-hint is-muted">{t('BOOKING_PHOTO_HINT_M', { n: PHOTO_MAX })}</p>
        <div class="booking-photos">
          <For each={p.form.photos()}>
            {(src, i) => (
              <div class="booking-photo">
                <img src={src} alt="" />
                <button
                  type="button"
                  class="booking-photo-remove"
                  aria-label={t('BOOKING_PHOTO_REMOVE_M')}
                  onClick={() => p.form.setPhotos(p.form.photos().filter((_, j) => j !== i()))}
                >
                  ×
                </button>
              </div>
            )}
          </For>
          <Show when={p.form.photos().length < PHOTO_MAX}>
            <button type="button" class="booking-photo is-add" onClick={() => void addPhoto()}>
              <ImagePlus size={22} />
              <span>{t('BOOKING_PHOTO_ADD_M')}</span>
            </button>
          </Show>
        </div>
      </BookingBlock>
    </>
  )
}
