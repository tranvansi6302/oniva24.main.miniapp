/**
 * Tắt zoom trang như app native. Phần chặn zoom chính nằm ở <meta viewport> (user-scalable=no, min / max scale 1) và ở host
 * (WebView supportZoom: false); ở đây chỉ chặn sự kiện `gesture*` của iOS Safari.
 *
 * KHÔNG chặn `touchmove` nhiều ngón bằng preventDefault (bản cũ trong homebooking-kit làm vậy): cử chỉ 3-4 ngón của hệ điều hành
 * (chụp màn hình) có thể không bao giờ gửi touchend / touchcancel cho trang, `touches.length` kẹt > 1 nên MỌI lần vuốt sau đó
 * đều bị preventDefault → không cuộn dọc được nữa cho tới khi mở lại app.
 */
export const disablePageZoom = () => {
  if (typeof document === 'undefined') return
  const stop = (e: Event) => e.preventDefault()
  document.addEventListener('gesturestart', stop, { passive: false })
  document.addEventListener('gesturechange', stop, { passive: false })
  document.addEventListener('gestureend', stop, { passive: false })
}
