import { useStack, type Route } from 'homebooking-design'

/** Màn mà một nút / dòng mở ra: `to={() => routes.xxx(id)}`. */
export type RouteTo = () => Route

/**
 * Prop `to` của các thành phần bấm được (Button, ListItem, LinkButton, MenuTile): chạm là dựng sẵn màn (stack.prepare),
 * nhả tay chỉ còn trượt vào (stack.push). Mọi nút mở màn đi qua đây thì màn nào cũng mượt mà không phải tự gọi stack.link.
 * Gọi lúc dựng component; không có `to` thì không đụng tới NavStack (dùng được cả ngoài NavStack).
 */
export const routeLink = (to: RouteTo | undefined) => {
  if (!to) return undefined
  return useStack().link(to)
}
