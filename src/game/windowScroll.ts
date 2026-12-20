import { useLayoutEffect, useRef } from 'react'

const PANEL_SELECTOR = '.menu-popover-surface, .game-dialog-panel'
const BOTTOM_INSET = 20
const POPOVER_BOTTOM_INSET = 16

function maxWindowHeight(panel: HTMLElement) {
  const maxHeight = parseFloat(getComputedStyle(panel).maxHeight)
  return Number.isFinite(maxHeight) && maxHeight > 0 ? maxHeight : window.innerHeight - 32
}

/**
 * Shared scroll-window controller for every popover and dialog.
 * - Locks horizontal drift.
 * - Decides scrollability from content height (independent of the current bottom padding,
 *   so the state can never flip-flop).
 * - Keeps the bottom inset only when everything fits; scrollable windows have no bottom
 *   inset, so the last item can reach the rounded window edge.
 */
export function attachWindowScroll(scroller: HTMLElement) {
  let disposed = false
  const observed = new Set<Element>()
  let resizeObserver: ResizeObserver | null = null

  const sync = () => {
    if (disposed) return
    if (scroller.scrollLeft !== 0) scroller.scrollLeft = 0

    const styles = getComputedStyle(scroller)
    const paddingTop = parseFloat(styles.paddingTop) || 0
    const paddingBottom = parseFloat(styles.paddingBottom) || 0
    let scrollable: boolean
    if (scroller.classList.contains('menu-popover-scroll')) {
      // Intrinsic height excludes both paddings, then assumes the fit-state bottom inset,
      // so toggling padding-bottom can never flip the decision back and forth.
      const limit = maxWindowHeight(scroller)
      const contentHeight = scroller.scrollHeight - paddingTop - paddingBottom
      scrollable = contentHeight + paddingTop + POPOVER_BOTTOM_INSET > limit + 0.5
    } else {
      const panel = scroller.closest<HTMLElement>(PANEL_SELECTOR) ?? scroller.parentElement
      const limit = panel ? maxWindowHeight(panel) : window.innerHeight - 32
      const contentHeight = scroller.scrollHeight - paddingBottom
      scrollable = contentHeight + BOTTOM_INSET > limit + 0.5
    }
    const next = scrollable ? 'true' : 'false'
    if (scroller.dataset.scrollable !== next) scroller.dataset.scrollable = next
  }

  const observeChildren = () => {
    if (!resizeObserver) return
    const next = new Set<Element>(Array.from(scroller.children))
    for (const child of observed) {
      if (!next.has(child)) {
        resizeObserver.unobserve(child)
        observed.delete(child)
      }
    }
    for (const child of next) {
      if (!observed.has(child)) {
        resizeObserver.observe(child)
        observed.add(child)
      }
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      observeChildren()
      sync()
    })
    resizeObserver.observe(scroller)
  }
  observeChildren()

  const mutationObserver = new MutationObserver(() => {
    observeChildren()
    sync()
  })
  mutationObserver.observe(scroller, { childList: true, subtree: true })

  const lockHorizontal = () => {
    if (scroller.scrollLeft !== 0) scroller.scrollLeft = 0
  }
  scroller.addEventListener('scroll', lockHorizontal, { passive: true })
  window.addEventListener('resize', sync)

  // First measurement is synchronous inside useLayoutEffect, before the browser paints.
  sync()

  return () => {
    disposed = true
    resizeObserver?.disconnect()
    mutationObserver.disconnect()
    scroller.removeEventListener('scroll', lockHorizontal)
    window.removeEventListener('resize', sync)
  }
}

/** Attach the shared scroll controller to a ref in the same commit (before first paint). */
export function useWindowScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const scroller = ref.current
    if (!scroller) return
    return attachWindowScroll(scroller)
  }, [])
  return ref
}
