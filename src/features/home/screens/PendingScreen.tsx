import { img } from '@/core/assets/image-map'
import { useStack } from 'oniva-design'
import Button from '@/shared/ui/Button'
import Img from '@/shared/ui/Img'
import { t } from '@/core/i18n/i18n'

const pendingArt = img('HOME_PENDING_ILLUSTRATION_M')
import '@/shared/styles/screen.css'
import '@/features/home/home.css'

/** Màn chung cho tính năng chưa làm (Cộng đồng, Hội viên, Chuyên gia…): hình minh hoạ, lời nhắn và nút quay lại. */
export default function PendingScreen() {
  const stack = useStack()
  return (
    <div class="screen-state home-pending">
      <Img src={pendingArt} w={180} h={160} eager />
      <h1 class="home-pending-title">{t('HOME_PENDING_TITLE_M')}</h1>
      <p class="home-pending-desc">{t('HOME_PENDING_DESC_M')}</p>
      <Button variant="gray" icon="chevron-left" onClick={() => stack.pop()}>
        {t('HOME_PENDING_BACK_M')}
      </Button>
    </div>
  )
}
