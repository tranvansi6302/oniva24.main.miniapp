import { img } from '@/core/assets/image-map'
import { createMemo, createSignal, For, Match, Show, Switch } from 'solid-js'
import { fold, toast } from 'oniva-design'
import { createQuery } from 'oniva-kit/cache/query'
import { errorMessage } from 'oniva-kit/http/http-error'
import Alert from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import EmptyState from '@/shared/ui/EmptyState'
import Icon from '@/shared/ui/Icon'
import Img from '@/shared/ui/Img'
import PullToRefresh from '@/shared/ui/PullToRefresh'
import SearchBar from '@/shared/ui/SearchBar'
import Skeleton from '@/shared/ui/Skeleton'
import { session } from '@/core/auth/session'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import AddressFormSheet from '@/shared/addresses/AddressFormSheet'
import { deleteAddress, listMyAddresses, myAddressesKey } from '@/shared/addresses/api'
import type { UserAddress } from '@/shared/addresses/types'
import AddressCard from '@/features/account/components/AddressCard'

const noLogin = img('ACCOUNT_ADDRESSBOOK_NOT_LOGGED_IN_M')
import '@/shared/styles/screen.css'
import '@/features/account/account.css'

/** Sổ địa chỉ: tìm theo tên / ghi chú / địa chỉ, thêm / sửa qua AddressFormSheet, xoá có hỏi lại. */
export default function AddressBookScreen() {
  const userId = () => session()?.user?.id
  const addresses = createQuery(
    () => !!userId() && myAddressesKey(userId()!),
    () => listMyAddresses(userId()!),
  )
  const [search, setSearch] = createSignal('')
  const [formOpen, setFormOpen] = createSignal(false)
  const [editing, setEditing] = createSignal<UserAddress>()
  const [removing, setRemoving] = createSignal<UserAddress>()

  const shown = createMemo(() => {
    const q = fold(search().trim())
    const list = addresses.data() ?? []
    return q ? list.filter((a) => fold(`${a.name} ${a.note} ${a.fullText}`).includes(q)) : list
  })

  const openForm = (address?: UserAddress) => {
    setEditing(address)
    setFormOpen(true)
  }

  const remove = async (address: UserAddress) => {
    try {
      await withOverlayLoading(() => deleteAddress(address.id))
      toast('success', t('ACCOUNT_ADDRESS_DELETED_M'))
      addresses.refetch()
    } catch (e) {
      toast('error', errorMessage(e, t('ACCOUNT_ADDRESS_DELETE_FAILED_M')))
    }
  }

  return (
    <>
      <Show
        when={userId()}
        fallback={
          <div class="screen-state is-page">
            <EmptyState
              image={<Img src={noLogin} eager class="account-state-image" />}
              title={t('ACCOUNT_NOT_LOGGED_IN_TITLE_M')}
              description={t('ACCOUNT_NOT_LOGGED_IN_DESC_M')}
            />
          </div>
        }
      >
        <PullToRefresh sources={[addresses]}>
          <div class="screen account-address-book">
            <SearchBar noCancel value={search()} placeholder={t('ACCOUNT_ADDRESS_SEARCH_M')} onInput={setSearch} />
            <Switch
              fallback={
                <div class="account-address-list">
                  <For each={[0, 1, 2]}>
                    {() => (
                      <Card class="account-address-card">
                        <Skeleton width="40%" height="18px" />
                        <Skeleton width="60%" height="14px" />
                        <Skeleton width="90%" height="14px" />
                      </Card>
                    )}
                  </For>
                </div>
              }
            >
              <Match when={addresses.error() && !addresses.data()}>
                <div class="screen-state">
                  <EmptyState
                    icon="alert-triangle"
                    title={t('ACCOUNT_ADDRESS_LOAD_FAILED_M')}
                    description={errorMessage(addresses.error())}
                    action={
                      <Button variant="tinted" onClick={() => addresses.refetch()}>
                        {t('COMMON_RETRY_M')}
                      </Button>
                    }
                  />
                </div>
              </Match>
              <Match when={addresses.data()}>
                <Show when={shown().length} fallback={<p class="account-empty-text">{t('ACCOUNT_ADDRESS_EMPTY_M')}</p>}>
                  <div class="account-address-list">
                    <For each={shown()}>{(a) => <AddressCard address={a} onEdit={() => openForm(a)} onDelete={() => setRemoving(a)} />}</For>
                  </div>
                </Show>
              </Match>
            </Switch>
            <div class="account-security">
              <Icon name="shield-check" size={22} color="currentColor" />
              <div class="account-security-body">
                <span class="account-security-title">{t('ACCOUNT_SECURITY_TITLE_M')}</span>
                <span class="account-security-desc">{t('ACCOUNT_SECURITY_DESC_M')}</span>
              </div>
            </div>
          </div>
        </PullToRefresh>
        <AddressFormSheet visible={formOpen()} userId={userId()!} address={editing()} onClose={() => setFormOpen(false)} onSaved={() => addresses.refetch()} />
        <Alert
          visible={!!removing()}
          icon="trash"
          title={t('ACCOUNT_DELETE_ADDRESS_TITLE_M')}
          message={t('ACCOUNT_DELETE_ADDRESS_DESC_M')}
          actions={[
            { text: t('COMMON_CANCEL_M'), style: 'cancel' },
            { text: t('COMMON_CONFIRM_M'), style: 'destructive' },
          ]}
          onAction={(i) => {
            const address = removing()
            setRemoving(undefined)
            if (i === 1 && address) void remove(address)
          }}
          onClose={() => setRemoving(undefined)}
        />
      </Show>
      <div class="screen-footer">
        <Button size="large" block icon="plus" disabled={!userId()} onClick={() => openForm()}>
          {t('ACCOUNT_ADD_ADDRESS_M')}
        </Button>
      </div>
    </>
  )
}
