import { Show, type JSX } from 'solid-js'
import Icon from './Icon'
import './tab-title.css'

/**
 * Tiêu đề nhỏ của tab không có tiêu đề lớn (`tab.noTitle` trong manifest): nằm trong dải thanh trên,
 * icon cùng màu chữ đứng trước chữ, chữ cỡ tiêu đề khối. Dùng làm phần tử đầu tiên của `.screen`.
 *
 *   <TabTitle icon="gear">{t('tab.account')}</TabTitle>
 *   <TabTitle icon="calendar" aside={range()}>{t('tab.officeCalendar')}</TabTitle>   // chữ phụ nhỏ, xám, sát phải
 */
export default function TabTitle(p: { icon: string; children: string; aside?: JSX.Element; placement?: 'bar' | 'content' }) {
  return (
    <h1 class="ui-tab-title" classList={{ 'is-content': p.placement === 'content' }}>
      <Icon name={p.icon} size={18} color="currentColor" />
      {p.children}
      <Show when={p.aside}>
        <span class="ui-tab-title-aside">{p.aside}</span>
      </Show>
    </h1>
  )
}
