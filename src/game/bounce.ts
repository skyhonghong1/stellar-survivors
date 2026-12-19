const BOUNCE_CLASS = 'game-bounce'
const BOUNCE_MS = 700
const CLICKABLE = 'button, [role="button"], [role="switch"], a[href]'

// Same keyframe curve as the trigger capsule bounce (game-q-open).
const T = [0, 0.16, 0.36, 0.55, 0.72, 0.87, 1]
const SX = [1, 0.9, 1.1, 0.95, 1.045, 0.985, 1]
const SY = [1, 0.84, 1.13, 0.96, 1.035, 0.99, 1]

type ActiveBounce = {
  el: HTMLElement
  original: string
  priority: string
  raf: number
}
let active: ActiveBounce | null = null

function sample(u: number) {
  let index = 0
  while (index < T.length - 2 && u > T[index + 1]) index++
  const span = T[index + 1] - T[index] || 1
  const local = Math.min(1, Math.max(0, (u - T[index]) / span))
  // ease-out between keyframes, like the CSS animation
  const eased = 1 - Math.pow(1 - local, 2.2)
  return {
    sx: SX[index] + (SX[index + 1] - SX[index]) * eased,
    sy: SY[index] + (SY[index + 1] - SY[index]) * eased,
  }
}

function stopActive() {
  if (!active) return
  window.cancelAnimationFrame(active.raf)
  active.el.classList.remove(BOUNCE_CLASS)
  if (active.original) active.el.style.setProperty('transform', active.original, active.priority)
  else active.el.style.removeProperty('transform')
  active = null
}

/**
 * Replays the gel bounce used by the main menu triggers on any control.
 * Driven with inline transforms (not CSS animations) so closing a popover never waits
 * for the button bounce before the panel can unmount.
 */
function replayBounce(el: HTMLElement) {
  if (!(el instanceof HTMLElement)) return
  if (el.getAttribute('data-bounce') === 'off') return
  // The three main triggers already bounce through their wrapper on open/close.
  if (el.closest('.game-menu-pop-trigger')) return
  if (el.matches(':disabled, [aria-disabled="true"]')) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  if (active) stopActive()

  const original = el.style.getPropertyValue('transform')
  const priority = el.style.getPropertyPriority('transform')
  const started = performance.now()
  const current: ActiveBounce = { el, original, priority, raf: 0 }
  active = current
  el.classList.add(BOUNCE_CLASS)

  const tick = (now: number) => {
    if (active !== current || !el.isConnected) {
      if (active === current) stopActive()
      return
    }
    const u = (now - started) / BOUNCE_MS
    if (u >= 1) {
      stopActive()
      return
    }
    const { sx, sy } = sample(Math.max(0, u))
    const scale = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
    el.style.transform = original ? `${scale} ${original}` : scale
    current.raf = window.requestAnimationFrame(tick)
  }
  current.raf = window.requestAnimationFrame(tick)
}

export function installGlobalButtonBounce() {
  if (typeof document === 'undefined' || document.documentElement.dataset.gameBounceReady) return
  document.documentElement.dataset.gameBounceReady = '1'

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button > 0 || (event.pointerType === 'mouse' && event.buttons === 0)) return
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(CLICKABLE) : null
      if (target) replayBounce(target)
    },
    { capture: true, passive: true },
  )

  // Keyboard activation has no pointerdown; detail === 0 marks a non-pointer click.
  document.addEventListener(
    'click',
    (event) => {
      if (event.detail !== 0) return
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(CLICKABLE) : null
      if (target) replayBounce(target)
    },
    true,
  )
}