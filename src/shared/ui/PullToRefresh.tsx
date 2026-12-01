import { createSignal, splitProps, type ComponentProps } from 'solid-js'
import { PullToRefresh as HomeBookingPullToRefresh } from 'homebooking-design'
import { refreshSources, type RefreshSource } from '@/core/cache/refresh-sources'

type Props = Omit<ComponentProps<typeof HomeBookingPullToRefresh>, 'refreshing' | 'onRefresh'> & {
  /** Nguồn dữ liệu của màn: kéo xuống là tải lại hết, vòng xoay chạy tới khi nguồn cuối cùng xong. */
  sources?: readonly RefreshSource[]
  /** Tự điều khiển vòng xoay (ít dùng). Bỏ trống thì tự tắt khi tải xong. */
  refreshing?: boolean
  /** Việc thêm khi kéo (ngoài `sources`). Trả promise thì vòng xoay chờ. */
  onRefresh?: () => unknown
}

/**
 * Kéo xuống để làm mới (homebooking-design PullToRefresh), bọc ngoài nội dung màn. Chỉ cần truyền nguồn dữ liệu:
 *
 *   const banners = createQuery(bannersKey, () => listBanners())
 *   const list = createPaged((page, size) => listNews({ page, size }), PAGE_SIZE)
 *   <PullToRefresh sources={[banners, list]}>…</PullToRefresh>
 *
 * Nguồn: kết quả `createQuery` (refetch), `createPaged` (reset) hoặc hàm (vd. `() => reload()`).
 * Lỗi khi tải lại vẫn tắt vòng xoay; màn tự hiện lỗi như lúc tải lần đầu.
 */
export default function PullToRefresh(p: Props) {
  const [own, rest] = splitProps(p, ['sources', 'refreshing', 'onRefresh'])
  const [busy, setBusy] = createSignal(false)

  const refresh = () => {
    if (busy()) return
    // vòng xoay đã chạy khi thả tay: luôn bật rồi tắt `refreshing` để nó thu lại, kể cả khi không có gì để tải
    setBusy(true)
    const extra = own.onRefresh ? [own.onRefresh] : []
    void refreshSources([...(own.sources ?? []), ...extra]).finally(() => setBusy(false))
  }

  return <HomeBookingPullToRefresh {...rest} refreshing={own.refreshing ?? busy()} onRefresh={refresh} />
}
