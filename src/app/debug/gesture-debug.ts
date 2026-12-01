/**
 * Bản debug cử chỉ (chỉ build với VITE_GESTURE_DEBUG=1): khung chữ trên màn ghi lại sự kiện chạm thật của WebView
 * (pointer / touch / capture / ẩn app) và quyết định của TabBarView, để chụp màn hình khi tái hiện lỗi trên máy thật.
 * Không chặn chạm (pointer-events: none), không ảnh hưởng cử chỉ.
 */
type DebugWindow = Window & {
  __homebookingGesture?: { owner: () => number; live: () => number }
  __homebookingGestureLog?: (msg: string) => void
}
const w = window as DebugWindow

export const startGestureDebug = () => {
  const box = document.createElement('div')
  box.setAttribute('aria-hidden', 'true')
  box.style.cssText =
    'position:fixed;left:4px;right:4px;top:calc(env(safe-area-inset-top,0px) + 48px);z-index:2147483647;pointer-events:none;' +
    'background:rgba(0,0,0,.78);color:#0f0;font:10px/1.3 monospace;padding:4px 6px;border-radius:6px;white-space:pre-wrap;word-break:break-all;max-height:46vh;overflow:hidden'
  document.body.appendChild(box)

  const lines: string[] = []
  let touches = 0
  const t0 = performance.now()
  const g = () => w.__homebookingGesture
  let dirty = false
  const paint = () => {
    dirty = false
    const s = g()
    const head = `touches=${touches} ngónThật=${s?.live() ?? '?'} khoá=${s ? (s.owner() < 0 ? 'trống' : s.owner() + 'ms') : '?'}`
    box.textContent = head + '\n' + lines.join('\n')
  }
  const log = (msg: string) => {
    lines.unshift(`${((performance.now() - t0) / 1000).toFixed(1)} ${msg}`)
    if (lines.length > 26) lines.length = 26
    if (!dirty) {
      dirty = true
      requestAnimationFrame(paint)
    }
  }
  w.__homebookingGestureLog = log

  const where = (t: EventTarget | null) => {
    const el = t as Element | null
    if (!el?.tagName) return '?'
    const c = typeof el.className === 'string' ? el.className.split(' ')[0] : ''
    return el.tagName.toLowerCase() + (c ? '.' + c : '')
  }
  const moves = new Map<number, number>()
  const opt = { capture: true, passive: true } as const
  window.addEventListener(
    'pointerdown',
    (e) => {
      moves.set(e.pointerId, 0)
      log(`P↓ #${e.pointerId} ${e.pointerType} prim=${e.isPrimary} ${where(e.target)}`)
    },
    opt,
  )
  window.addEventListener(
    'pointermove',
    (e) => {
      const n = moves.get(e.pointerId)
      if (n === undefined) return
      moves.set(e.pointerId, n + 1)
      if (n === 0) log(`P→ #${e.pointerId} (move đầu)`)
    },
    opt,
  )
  const end = (e: PointerEvent) => {
    log(`P${e.type === 'pointerup' ? '↑' : '✕cancel'} #${e.pointerId} moves=${moves.get(e.pointerId) ?? '-'}`)
    moves.delete(e.pointerId)
  }
  window.addEventListener('pointerup', end, opt)
  window.addEventListener('pointercancel', end, opt)
  window.addEventListener('lostpointercapture', (e) => log(`lostcapture #${e.pointerId} ${where(e.target)}`), opt)
  const touch = (e: TouchEvent) => {
    touches = e.touches.length
    log(`T${e.type.slice(5)} touches=${e.touches.length} changed=${e.changedTouches.length}`)
  }
  window.addEventListener('touchstart', touch, opt)
  window.addEventListener('touchend', touch, opt)
  window.addEventListener('touchcancel', touch, opt)
  window.addEventListener('blur', () => log('window blur'))
  window.addEventListener('focus', () => log('window focus'))
  document.addEventListener('visibilitychange', () => log('visibility ' + document.visibilityState))
  setInterval(paint, 500)
  log('gesture debug bật')
}
