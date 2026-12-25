import { Show } from 'solid-js'
import Card from '@/shared/ui/Card'
import LinkButton from '@/shared/ui/LinkButton'
import Tag from '@/shared/ui/Tag'
import { t } from '@/core/i18n/i18n'
import type { UserAddress } from '@/shared/addresses/types'
import '@/features/account/account.css'

/** Một địa chỉ trong sổ địa chỉ: tên gợi nhớ (+ nhãn Mặc định), ghi chú, địa chỉ đầy đủ, nút Sửa / Xoá. */
export default function AddressCard(p: { address: UserAddress; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card class="account-address-card">
      <div class="account-address-card-body">
        <div class="account-address-card-head">
          <span class="account-address-card-name">{p.address.name}</span>
          <Show when={p.address.isDefault}>
            <Tag tone="info" size="small">
              {t('ACCOUNT_ADDRESS_DEFAULT_M')}
            </Tag>
          </Show>
        </div>
        <span class="account-address-card-note">{p.address.note || t('ACCOUNT_ADDRESS_NO_NOTE_M')}</span>
        <span class="account-address-card-text">{p.address.fullText}</span>
      </div>
      <div class="account-address-card-actions">
        <LinkButton tone="info" onClick={() => p.onEdit()}>
          {t('ACCOUNT_EDIT_M')}
        </LinkButton>
        <span class="account-address-card-sep" aria-hidden="true">
          |
        </span>
        <LinkButton tone="danger" onClick={() => p.onDelete()}>
          {t('ACCOUNT_DELETE_M')}
        </LinkButton>
      </div>
    </Card>
  )
}
