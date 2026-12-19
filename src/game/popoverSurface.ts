/**
 * Popover surface lifecycle.
 *
 * While the official Liquid Glass surface unfolds, the WebGL canvas draws the liquid
 * morph. Once the official spring timeline actually settles (ride/zoom/clip vars cleared
 * and the content fully shown), the default frosted window takes over: the host gets the
 * frosted skin, the canvas is excluded from child-button snapshots and fades out. Closing
 * reverses this so the liquid surface is visible again as it folds back.
 */
const RIDE_VARS = ['--glass-zoom', '--glass-ride-x', '--glass-ride-y', '--glass-clip', '--glass-soft']

export function markPopupCanvasSkipped(panel: HTMLElement) {
  panel.querySelectorAll(':scope > canvas').forEach((canvas) => canvas.setAttribute('data-glass-skip', ''))
}

function restorePopupCanvas(panel: HTMLElement) {
  panel.querySelectorAll(':scope > canvas').forEach((canvas) => canvas.removeAttribute('data-glass-skip'))
}

function surfaceSettled(panel: HTMLElement, list: HTMLElement) {
  // The CSS fallback (no WebGL) has no liquid canvas to wait for.
  if (panel.hasAttribute('data-glass-off')) return true

  // --glass-out lives on the panel (content host); the ride/zoom vars live on the list.
  const out = parseFloat(panel.style.getPropertyValue('--glass-out'))
  if (!(out >= 0.999)) return false
  for (const name of RIDE_VARS) {
    if (list.style.getPropertyValue(name)) return false
  }
  return true
}

/** Watch the official spring timeline and switch to the frosted window exactly when it settles. */
export function settlePopoverSurface(panel: HTMLElement, list: HTMLElement) {
  let disposed = false
  let raf = 0
  // If a popup is reopened before its closing crossfade ended, return to the liquid state.
  panel.classList.remove('game-pop-panel--leaving')

  const check = () => {
    if (disposed) return
    if (!surfaceSettled(panel, list)) {
      raf = requestAnimationFrame(check)
      return
    }
    if (!panel.classList.contains('game-pop-panel--settled')) {
      panel.classList.add('game-pop-panel--settled')
      markPopupCanvasSkipped(panel)
      // Refresh only the child glass controls so they sample the frosted window.
      // (A global resize would also redraw the whole popup surface for nothing.)
      list.querySelectorAll<HTMLElement>('[data-glass-host]').forEach((host) => {
        host.dispatchEvent(new Event('glass-measure'))
      })
    }
  }

  // First check is synchronous: the no-WebGL fallback enters its frosted state before paint.
  check()

  return () => {
    disposed = true
    cancelAnimationFrame(raf)
  }
}

/** Called when a popover starts closing/replaced: bring the liquid canvas back for the fold. */
export function clearPopoverSurface(panel: HTMLElement) {
  const wasSettled = panel.classList.contains('game-pop-panel--settled')
  panel.classList.remove('game-pop-panel--settled')
  if (wasSettled) panel.classList.add('game-pop-panel--leaving')
  restorePopupCanvas(panel)
}
