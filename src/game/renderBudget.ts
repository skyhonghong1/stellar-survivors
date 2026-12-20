/**
 * Canvas backing-store budget for the official Liquid Glass renderer.
 *
 * The official engine and controls read `window.devicePixelRatio` (capped at 2 by the
 * engine) every time they size a canvas. Phones often report 3 and many laptops 1.5–2,
 * which makes the popup surface, its two 2D layers, the page snapshot and the WebGL
 * textures needlessly large. We cap the JS-visible value before the engine is created;
 * CSS layout and DOM text stay at the real device resolution.
 *
 * Budgets: phones/tablets 1.25, desktop capped at 1.0, low-memory or ≤4-thread
 * devices 1.0. A 1x display is already at the 1.0 floor and is not upscaled from below.
 */
type NavigatorWithMemory = Navigator & { deviceMemory?: number }

const MOBILE_CAP = 1.25
const DESKTOP_CAP = 1
const LOW_CAP = 1

function budgetCap() {
  const nav = navigator as NavigatorWithMemory
  const memory = nav.deviceMemory
  const cores = nav.hardwareConcurrency
  const constrained =
    (typeof memory === 'number' && memory <= 4) ||
    (typeof cores === 'number' && cores > 0 && cores <= 4)
  if (constrained) return LOW_CAP
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
  return coarse ? MOBILE_CAP : DESKTOP_CAP
}

export function installGlassRenderBudget() {
  if (typeof window === 'undefined') return
  const raw = window.devicePixelRatio || 1
  const cap = Math.min(raw, budgetCap())
  if (cap >= raw - 1e-3) return
  try {
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      enumerable: true,
      get: () => cap,
    })
  } catch {
    // Non-configurable host: leave the engine's own cap in place.
  }
}
