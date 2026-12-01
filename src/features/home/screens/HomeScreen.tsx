import { t } from '@/core/i18n/i18n'
import '@/shared/styles/screen.css'

/** Tab Trang chủ: hiện chỉ có chữ ở giữa màn, chờ thiết kế. */
export default function HomeScreen() {
  return (
    <div class="screen-state is-page">
      <p class="screen-section-title">{t('DEMO_TAB_HOME_M')}</p>
    </div>
  )
}
