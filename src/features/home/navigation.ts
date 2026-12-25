import { useStack } from 'oniva-design'
import { routes } from '@/app/routes'
import type { MarketKind } from '@/shared/market/types'

/** Điều hướng của trang chủ: mỗi thẻ / nút mở đúng màn. Gọi lúc dựng component (cần NavStack). */
export function useHomeNav() {
  const stack = useStack()
  return {
    /** Tìm dịch vụ / đối tác theo từ khoá (rỗng = màn tìm kiếm trống). */
    search: (q?: string) => stack.push(routes.search(q?.trim() || undefined)),
    offers: () => stack.push(routes.offers()),
    market: (kind: MarketKind) => stack.push(routes.marketList(kind)),
    community: () => stack.push(routes.community()),
    news: () => stack.push(routes.news()),
  }
}
