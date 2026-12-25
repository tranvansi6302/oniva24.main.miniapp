/** Nhích quá bấy nhiêu px mới chốt hướng vuốt. */
const SLOP = 6

/**
 * Vuốt ngang trên một dải cuộn thì giữ cử chỉ ở dải đó. Kéo-làm-mới của trang chỉ nhìn độ lệch dọc, nên vuốt ngang hơi
 * chéo ở đầu trang sẽ làm cả trang nhấp nhô theo. Chặn `touchmove` nổi lên khi hướng vuốt là ngang; cuộn gốc không đổi.
 */
export const keepSideways = (el: HTMLElement) => {
  let x = 0
  let y = 0
  let sideways: boolean | undefined
  el.addEventListener(
    'touchstart',
    (e) => {
      x = e.touches[0]?.clientX ?? 0
      y = e.touches[0]?.clientY ?? 0
      sideways = undefined
    },
    { passive: true },
  )
  el.addEventListener(
    'touchmove',
    (e) => {
      const touch = e.touches[0]
      if (!touch) return
      const dx = Math.abs(touch.clientX - x)
      const dy = Math.abs(touch.clientY - y)
      if (sideways === undefined && Math.max(dx, dy) > SLOP) sideways = dx > dy
      if (sideways ?? dx > dy) e.stopPropagation()
    },
    { passive: true },
  )
}
