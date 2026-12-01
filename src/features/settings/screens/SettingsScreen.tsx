import { t } from '@/core/i18n/i18n'
import '@/shared/styles/screen.css'

/** Tab Cài đặt: hiện chỉ có chữ ở giữa màn, chờ thiết kế. */
export default function SettingsScreen() {
  return (
    <div class="screen-state is-page">
      <p class="screen-section-title">{t('DEMO_TAB_SETTINGS_M')}</p>
    </div>
  )
}
