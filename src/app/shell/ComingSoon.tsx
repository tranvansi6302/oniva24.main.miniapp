import EmptyState from '@/shared/ui/EmptyState'
import { t } from '@/core/i18n/i18n'
import '@/shared/styles/screen.css'

/** Tab chưa làm xong: báo "Đang phát triển" giữa màn. */
export default function ComingSoon() {
  return (
    <div class="screen-state">
      <EmptyState icon="DEMO_COMING_SOON_M" title={t('COMMON_DEV_M')} description={t('COMMON_DEV_DESC_M')} />
    </div>
  )
}
