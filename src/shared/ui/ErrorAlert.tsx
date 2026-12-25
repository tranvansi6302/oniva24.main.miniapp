import Alert from './Alert'
import { t } from '@/core/i18n/i18n'

/** Popup báo lỗi từ API. `message` null = đóng; giữ chữ cũ trong lúc popup đang mờ dần. */
export default function ErrorAlert(p: { title: string; message: string | null; onClose: () => void; icon?: string }) {
  let last = ''
  const text = () => (last = p.message ?? last)
  return (
    <Alert
      visible={!!p.message}
      icon={p.icon ?? 'DEMO_LOGIN_ERROR_M'}
      tone="danger"
      title={p.title}
      message={text()}
      actions={[{ text: t('COMMON_CLOSE_M') }]}
      onAction={() => p.onClose()}
      onClose={() => p.onClose()}
    />
  )
}
