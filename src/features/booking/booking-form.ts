import { createEffect, createMemo, createSignal, on } from 'solid-js'
import { toast, useScreenActive } from 'oniva-design'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { listMyAddresses, myAddressesKey } from '@/shared/addresses/api'
import { saveLocalBooking } from '@/shared/bookings/local-bookings'
import type { LocalBooking, LocalBookingInput } from '@/shared/bookings/types'
import { getServiceCatalog, serviceCatalogKey } from '@/shared/catalog/api'
import { getMyProfile, myProfileKey } from '@/shared/user/api'
import { listServiceGroups, SERVICE_GROUPS_STALE_MS, serviceGroupsKey } from '@/features/booking/api'
import { isPremiumService, toBookingService } from '@/features/booking/services'
import { BOOKING_TIMES, dateAfter, isSlotAvailable } from '@/features/booking/slots'
import type { BookingService, BookingStep } from '@/features/booking/types'
import { normalizePhone, validateContact, validateSchedule } from '@/features/booking/validation'

/**
 * Trạng thái form đặt lịch 3 bước (dùng chung cho BookingScreen và các khối trong components/).
 * Gọi trong lúc dựng component (dùng createQuery, useScreenActive). Chỉ gọi khi đã đăng nhập.
 */
export const createBookingForm = (o: { serviceId: () => string | undefined; userId: () => string; fallbackName: () => string }) => {
  // ---- dữ liệu ----
  // khách chưa đăng nhập (tab Đặt lịch): chỉ tải danh mục dịch vụ
  const profile = createQuery(
    () => !!o.userId() && myProfileKey(),
    () => getMyProfile(),
  )
  const addresses = createQuery(
    () => !!o.userId() && myAddressesKey(o.userId()),
    () => listMyAddresses(o.userId()),
  )
  const fromDetail = () => !!o.serviceId()
  const detail = createQuery(
    () => fromDetail() && serviceCatalogKey(o.serviceId() ?? ''),
    () => getServiceCatalog(o.serviceId() ?? ''),
  )
  const groups = createQuery(
    () => !fromDetail() && serviceGroupsKey(),
    () => listServiceGroups(),
    { staleMs: SERVICE_GROUPS_STALE_MS },
  )

  // quay lại từ màn Hồ sơ / Sổ địa chỉ: lấy thông tin mới nhất
  createEffect(
    on(
      useScreenActive(),
      (active) => {
        if (!active || !o.userId()) return
        profile.refetch()
        addresses.refetch()
      },
      { defer: true },
    ),
  )

  // ---- dịch vụ: không chọn sẵn; chọn nhóm xong mới chọn dịch vụ, đổi nhóm thì bỏ dịch vụ đã chọn ----
  const [categoryId, setCategoryId] = createSignal('')
  const [chosenServiceId, setChosenServiceId] = createSignal('')
  const activeGroup = createMemo(() => {
    return (groups.data() ?? []).find((g) => g.id === categoryId())
  })
  const service = createMemo<BookingService | undefined>(() => {
    if (fromDetail()) {
      const d = detail.data()
      return d && toBookingService(d)
    }
    const items = activeGroup()?.items ?? []
    return items.find((x) => x.id === chosenServiceId())
  })
  const selectCategory = (id: string) => {
    setCategoryId(id)
    setChosenServiceId('')
  }
  const premium = () => isPremiumService(service()?.name ?? '')

  // ---- liên hệ: lấy từ hồ sơ, sửa ở màn Hồ sơ; hồ sơ chưa có số (hoặc không tải được) thì nhập tại chỗ ----
  const name = () => profile.data()?.fullName || o.fallbackName()
  const [typedPhone, setTypedPhone] = createSignal('')
  const savedPhone = () => profile.data()?.phone ?? ''
  const phone = () => savedPhone() || typedPhone()

  // ---- địa chỉ: mặc định địa chỉ isDefault (đầu danh sách); thêm mới xong thì chọn địa chỉ mới nhất ----
  const [addressId, setAddressId] = createSignal<string>()
  const [pickNewest, setPickNewest] = createSignal(false)
  const address = createMemo(() => {
    const list = addresses.data() ?? []
    return list.find((x) => x.id === addressId()) ?? list.find((x) => x.isDefault) ?? list[0]
  })
  const savedAddress = () => address()?.fullText || profile.data()?.fullAddress || ''
  const [typedAddress, setTypedAddress] = createSignal('')
  const addressText = () => savedAddress() || typedAddress()
  createEffect(
    on(
      addresses.data,
      (list) => {
        if (!pickNewest() || !list?.length) return
        setAddressId(list.reduce((a, b) => (Number(b.id) > Number(a.id) ? b : a)).id)
        setPickNewest(false)
      },
      { defer: true },
    ),
  )
  /** Lưu xong ở AddressFormSheet. `editedId` rỗng = vừa thêm mới. */
  const addressSaved = (editedId?: string) => {
    if (editedId) setAddressId(editedId)
    else setPickNewest(true)
    addresses.refetch()
  }

  // ---- lịch hẹn ----
  const today = () => dateAfter(0)
  // hôm nay hết mốc giờ thì mặc định ngày mai
  const firstDay = () => (BOOKING_TIMES.some((x) => isSlotAvailable(today(), x)) ? today() : dateAfter(1))
  const [date, setDate] = createSignal(firstDay())
  const [chosenSlot, setSlot] = createSignal('')
  /** Mốc giờ còn đặt được của ngày đang chọn. */
  const slots = createMemo(() => BOOKING_TIMES.filter((x) => isSlotAvailable(date(), x)))
  const slot = createMemo(() => (slots().includes(chosenSlot()) ? chosenSlot() : (slots()[0] ?? '')))
  const [conditionNote, setConditionNote] = createSignal('')
  // ảnh hiện trạng: chưa có API nhận ảnh nên chỉ giữ trên form
  const [photos, setPhotos] = createSignal<string[]>([])

  // ---- bước, lỗi, gửi ----
  const [step, setStep] = createSignal<BookingStep>(1)
  const [error, setError] = createSignal('')
  const [submitted, setSubmitted] = createSignal<LocalBooking>()

  const checkContact = () => validateContact({ name: name(), phone: phone(), address: addressText() })
  const checkSchedule = () => validateSchedule({ serviceId: service()?.id, scheduled: true, date: date(), slot: slot() })

  const next = () => {
    const err = step() === 1 ? (service() ? undefined : 'BOOKING_ERROR_SERVICE_M') : (checkContact() ?? checkSchedule())
    setError(err ?? '')
    if (!err) setStep(step() === 1 ? 2 : 3)
  }
  const back = () => {
    setError('')
    setStep(step() === 3 ? 2 : 1)
  }
  const goTo = (to: BookingStep) => {
    setError('')
    setStep(to)
  }
  const reset = () => {
    goTo(1)
    setConditionNote('')
    setPhotos([])
    setDate(firstDay())
    setSlot('')
    setAddressId(undefined)
  }

  const submit = async () => {
    const s = service()
    const err = checkContact() ?? checkSchedule()
    setError(err ?? '')
    if (err || !s) return
    const input: LocalBookingInput = {
      kind: 'service',
      serviceId: s.id,
      serviceName: s.name,
      serviceImage: s.image || undefined,
      customerName: name().trim(),
      phone: normalizePhone(phone()),
      address: addressText().trim(),
      date: date(),
      timeSlot: slot(),
      conditionNote: conditionNote().trim(),
      specialRequest: '',
    }
    try {
      const booking = await withOverlayLoading(() => saveLocalBooking(input))
      toast('success', t('BOOKING_SUBMITTED_M'))
      setSubmitted(booking)
      return booking
    } catch (e) {
      toast('error', errorMessage(e, t('BOOKING_SUBMIT_FAILED_M')))
    }
  }

  return {
    profile,
    addresses,
    detail,
    groups,
    fromDetail,
    activeGroup,
    service,
    selectCategory,
    selectService: setChosenServiceId,
    premium,
    name,
    savedPhone,
    phone,
    typedPhone,
    setTypedPhone,
    address,
    savedAddress,
    typedAddress,
    setTypedAddress,
    addressText,
    selectAddress: setAddressId,
    addressSaved,
    date,
    setDate,
    slots,
    slot,
    setSlot,
    conditionNote,
    setConditionNote,
    photos,
    setPhotos,
    goTo,
    reset,
    step,
    error,
    submitted,
    next,
    back,
    submit,
  }
}

export type BookingForm = ReturnType<typeof createBookingForm>
