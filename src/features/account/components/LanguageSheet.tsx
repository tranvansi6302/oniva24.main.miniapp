import { For } from 'solid-js'
import BottomSheet from '@/shared/ui/BottomSheet'
import Icon from '@/shared/ui/Icon'
import ListItem from '@/shared/ui/ListItem'
import ListSection from '@/shared/ui/ListSection'
import { locale, setLocale, t } from '@/core/i18n/i18n'
import { LANGUAGES } from '@/features/account/constants'
import '@/features/account/account.css'

/** Sheet chọn ngôn ngữ: chọn xong đổi ngay (mọi chữ trong app đổi theo) và đóng sheet. */
export default function LanguageSheet(p: { visible: boolean; onClose: () => void }) {
  return (
    <BottomSheet visible={p.visible} title={t('ACCOUNT_LANGUAGE_TITLE_M')} fitContent grabber onClose={() => p.onClose()}>
      <ListSection class="account-sheet-list">
        <For each={LANGUAGES}>
          {(l) => (
            <ListItem
              label={t(l.nameKey)}
              right={l.id === locale() ? <Icon name="check" size={20} color="var(--app-primary)" /> : undefined}
              onClick={() => {
                void setLocale(l.id)
                p.onClose()
              }}
            />
          )}
        </For>
      </ListSection>
    </BottomSheet>
  )
}
