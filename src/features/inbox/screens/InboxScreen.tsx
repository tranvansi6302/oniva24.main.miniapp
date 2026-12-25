import { createSignal } from 'solid-js'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import EmptyState from '@/shared/ui/EmptyState'
import Icon from '@/shared/ui/Icon'
import Img from '@/shared/ui/Img'
import PageHeader from '@/shared/ui/PageHeader'
import SegmentedControl from '@/shared/ui/SegmentedControl'
import '@/features/inbox/inbox.css'

/** Tab Thông báo: Tin nhắn / Thông báo. Chưa có API nên cả hai đều trống ("Bạn chưa có …"). */
const GROUPS = [
  { key: 'messages', icon: 'mail', art: img('INBOX_MESSAGES_EMPTY_M') },
  { key: 'notices', icon: 'bell', art: img('INBOX_NOTICES_EMPTY_M') },
] as const

export default function InboxScreen() {
  const [tab, setTab] = createSignal(0)
  const group = () => GROUPS[tab()]
  return (
    <>
      <PageHeader title={t('INBOX_TITLE_M')} subtitle={t('INBOX_SUBTITLE_M')} />
      <div class="inbox-tab">
        <SegmentedControl items={GROUPS.map((g) => t(`INBOX_${g.key.toUpperCase()}_M`))} value={tab()} onChange={setTab} />
        <div class="inbox-empty">
          <EmptyState
            image={<Img src={group().art} eager class="inbox-art" fallback={<Icon name={group().icon} size={56} color="currentColor" />} />}
            title={t(`INBOX_EMPTY_${group().key.toUpperCase()}_M`)}
          />
        </div>
      </div>
    </>
  )
}
