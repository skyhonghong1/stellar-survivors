export type Theme = 'dark' | 'light'

const THEME_KEY = 'stellar-theme'
export const FONT_KEY = 'stellar-font-size'
export const FONT_MIN = 12
export const FONT_MAX = 24
export const FONT_DEFAULT = 16

const META: Record<Theme, string> = { dark: '#050608', light: '#f4f4f8' }
const listeners = new Set<() => void>()
let themeTimers: number[] = []
let clearThemeSettle: (() => void) | null = null

const clearThemeTimers = () => {
  themeTimers.forEach((timer) => window.clearTimeout(timer))
  themeTimers = []
}

const readTheme = (): Theme => {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.classList.contains('light') ? 'light' : 'dark'
}

let current: Theme = readTheme()

export const getTheme = () => current

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setTheme(theme: Theme) {
  if (theme === current) return
  current = theme

  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.classList.toggle('light', theme === 'light')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[theme])

  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {}

  listeners.forEach((listener) => listener())

  // The Liquid Glass engine samples colours behind each host. After a theme flip every
  // mounted host must measure again, including popovers that are currently open. A short
  // bounded schedule covers the 0.45s colour transition; a transitionend listener makes the
  // final pass reliable even when a busy main thread delays the first paint.
  clearThemeTimers()
  clearThemeSettle?.()
  const measure = () => {
    document.querySelectorAll('[data-glass-host]').forEach((host) => host.dispatchEvent(new Event('glass-measure')))
    window.dispatchEvent(new Event('resize'))
  }
  measure()
  requestAnimationFrame(measure)
  for (const delay of [240, 520, 900, 1400, 2000]) {
    themeTimers.push(window.setTimeout(measure, delay))
  }

  const stage = document.querySelector<HTMLElement>('.game-root')
  if (stage) {
    const onSettled = (event: TransitionEvent) => {
      if (event.target !== stage || event.propertyName !== 'background-color') return
      measure()
      requestAnimationFrame(measure)
      clearThemeSettle?.()
    }
    const timeout = window.setTimeout(() => clearThemeSettle?.(), 6000)
    clearThemeSettle = () => {
      stage.removeEventListener('transitionend', onSettled)
      window.clearTimeout(timeout)
      clearThemeSettle = null
    }
    stage.addEventListener('transitionend', onSettled)
  }
}

export function clampFontSize(value: number) {
  if (!Number.isFinite(value)) return FONT_DEFAULT
  return Math.min(FONT_MAX, Math.max(FONT_MIN, Math.round(value)))
}

export function loadFontSize() {
  try {
    const stored = Number(localStorage.getItem(FONT_KEY))
    if (stored) return clampFontSize(stored)
  } catch {}
  return FONT_DEFAULT
}

export function applyFontSize(value: number) {
  const size = clampFontSize(value)
  document.documentElement.style.setProperty('--font-scale', String(size / FONT_DEFAULT))
  try {
    localStorage.setItem(FONT_KEY, String(size))
  } catch {}
  return size
}