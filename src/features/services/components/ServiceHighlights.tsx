import { For } from 'solid-js'
import Icon from '@/shared/ui/Icon'
import { t } from '@/core/i18n/i18n'
import '@/features/services/services.css'

const FEATURES = [
  { icon: 'map-pin', key: 'SERVICES_FEATURE_ONSITE_M', color: 'var(--app-accent)' },
  { icon: 'shield-check', key: 'SERVICES_FEATURE_TRUSTED_M', color: 'var(--app-success)' },
  { icon: 'clock', key: 'SERVICES_FEATURE_FLEXIBLE_M', color: 'var(--app-info)' },
]

/** Khối cố định của chi tiết dịch vụ: một dòng 3 điểm nổi bật, một dòng cam kết. */
export default function ServiceHighlights() {
  return (
    <>
      <div class="services-detail-points">
        <For each={FEATURES}>
          {(f) => (
            <span class="services-detail-point">
              <Icon name={f.icon} size={14} color={f.color} />
              {t(f.key)}
            </span>
          )}
        </For>
      </div>
      <div class="services-detail-commit">
        <Icon name="award" size={18} color="var(--app-rank-gold)" />
        <span>{t('SERVICES_COMMIT_DESC_M')}</span>
      </div>
    </>
  )
}
