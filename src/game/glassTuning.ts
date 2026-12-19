import { MORPH, PULL, SPRINGS } from '@/components/liquid-glass/engine'

/**
 * App-level tuning for the Liquid Glass springs. The official component files stay untouched;
 * these exported runtime tables are adjusted once before the first render so every glass
 * surface (buttons, popovers, dialogs, switches and sliders) gets a livelier gel-like bounce.
 */
let applied = false

export function applyGlassTuning() {
  if (applied) return
  applied = true

  Object.assign(MORPH, {
    openSpeed: 26,
    openDamping: 0.58,
    crossSpeed: 18,
    crossDamping: 0.42,
    pinch: 0.06,
    calmSpeed: 14,
    closePace: 1.25,
    closeSoft: 0,
    closeKick: 1.5,
    closeDelay: 0.04,
    weight: 7,
    kick: 11,
    swingSpeed: 17,
    swingDamping: 0.44,
    throw: 96,
    openDelay: 0.06,
    drop: 62,
    dropDelay: 0.16,
    dropSpeed: 10,
    dropDamping: 0.68,
  })

  Object.assign(PULL, {
    release: 0.46,
    releaseBounce: 0.58,
    stretch: 0.6,
    smallStretchMax: 0.26,
    stretchMax: 0.16,
  })

  const springs = SPRINGS as unknown as Record<'press' | 'hoverX' | 'hoverY' | 'slide', { omega: number; zeta: number }>
  Object.assign(springs.press, { omega: 18, zeta: 0.38 })
  Object.assign(springs.hoverX, { omega: 17, zeta: 0.32 })
  Object.assign(springs.hoverY, { omega: 12, zeta: 0.26 })
  Object.assign(springs.slide, { omega: 15, zeta: 0.62 })
}