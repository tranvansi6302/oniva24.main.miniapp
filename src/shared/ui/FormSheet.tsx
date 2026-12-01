import { createSignal, type JSX } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Button from '@/shared/ui/Button'
import { t } from '@/core/i18n/i18n'
import './sheet.css'

/**
 * Form trong sheet: MỌI form dạng sheet dùng cái này, không tự ghép BottomSheet + nút ở từng màn.
 *
 *   <FormSheet visible={open()} title="Thông tin học sinh" onClose={close} onSubmit={save}>
 *     <TextField label="Họ và tên" … />
 *     <Select label="Lớp" … />
 *   </FormSheet>
 *
 * Đã lo sẵn:
 * - Cao vừa nội dung; dài quá thì dừng dưới capsule của SuperApp, các ô tự cuộn bên trong.
 * - Nút Huỷ / Lưu cố định ở đáy, chừa vùng an toàn dưới; bàn phím mở thì nằm ngay trên bàn phím.
 * - Phím Next của bàn phím sang ô kế tiếp, tới ô chọn (Select, ngày) thì tự mở; ô cuối là Done (homebooking-design).
 * - onSubmit trả Promise: nút Lưu hiện đang xử lý, chặn bấm lại tới khi xong. Lỗi nhập: tự set `error` cho ô
 *   rồi return (không đóng sheet). Đóng sheet khi lưu xong: gọi onClose trong onSubmit.
 */
export default function FormSheet(p: {
  visible: boolean
  title: string
  onClose: () => void
  onSubmit: () => unknown
  /** Chữ nút gửi, mặc định "Lưu". */
  submitText?: string
  /** Chữ nút huỷ, mặc định "Huỷ". Truyền chuỗi rỗng để bỏ nút huỷ. */
  cancelText?: string
  /** Khoá nút gửi (form chưa hợp lệ…). */
  submitDisabled?: boolean
  children: JSX.Element
}) {
  const [busy, setBusy] = createSignal(false)
  const submit = async () => {
    if (busy()) return
    const r = p.onSubmit()
    if (!(r instanceof Promise)) return
    setBusy(true)
    try {
      await r
    } finally {
      setBusy(false)
    }
  }
  const cancelText = () => p.cancelText ?? t('common.cancel')
  return (
    <BottomSheet
      visible={p.visible}
      title={p.title}
      fitContent
      onClose={p.onClose}
      footer={
        <>
          {cancelText() ? (
            <Button size="large" variant="gray" disabled={busy()} onClick={p.onClose}>
              {cancelText()}
            </Button>
          ) : null}
          {/* không vòng xoay trên nút: loading chung của API đã phủ màn; khoá nút khi đang gửi */}
          <Button size="large" disabled={busy() || p.submitDisabled} onClick={submit}>
            {p.submitText ?? t('common.save')}
          </Button>
        </>
      }
    >
      <div class="app-form-sheet">{p.children}</div>
    </BottomSheet>
  )
}
