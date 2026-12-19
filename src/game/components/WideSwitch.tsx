'use client'

import { Switch as SwitchControl } from '@ui-sdk/react/switch'
import { useRef, type PointerEvent } from 'react'

import { drawTrack, scaleOptics } from '@/components/liquid-glass/controls/glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from '@/components/liquid-glass/controls/glass/physics'
import { useGlassCanvas } from '@/components/liquid-glass/controls/glass/useGlassCanvas'
import { focusRing, useSyncedState } from '@/components/liquid-glass/controls/shared'

type WideSwitchProps = {
  checked?: boolean
  onChange?: (checked: boolean) => void
  color?: string
  disabled?: boolean
  ariaLabel?: string
  lensScale?: number
  refraction?: number
  knobBounce?: number
  className?: string
}

// The official Liquid Glass Switch proportions, with a 1.5× wider track.
// The white knob keeps its original size; only the travel distance grows.
const TRACK = { w: 137 * 1.5, h: 60 }
const KNOB = { w: 81, h: 51 }
const PAD = (TRACK.h - KNOB.h) / 2
// Tighter horizontal margins cover the pressed lens without adding extra canvas bleed.
const MARGIN = { x: 24, top: 50, bottom: 130 }
const HEIGHT = 36
const FLICK = { speed: 0.11, window: 80 }

/** Same liquid-glass behaviour as the official Switch, without a clickable label. */
export function WideSwitch({
  checked = false,
  onChange,
  color,
  disabled = false,
  ariaLabel = '深色模式',
  lensScale = 1.55,
  refraction = 26,
  knobBounce = 0.3,
  className = '',
}: WideSwitchProps) {
  const [on, setOn] = useSyncedState(checked, onChange)
  const unit = HEIGHT / TRACK.h
  const w = TRACK.w * unit
  const h = TRACK.h * unit
  const travel = TRACK.w - KNOB.w - PAD * 2

  const sim = useRef({
    pos: { x: on ? 1 : 0, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
    pressed: false,
    dragPos: null as number | null,
  })
  const drag = useRef<{ id: number; startX: number; startPos: number; moved: boolean; trail: { x: number; t: number }[] } | null>(null)
  const pointerToggled = useRef(false)

  const { canvasRef } = useGlassCanvas({
    width: (TRACK.w + MARGIN.x * 2) * unit,
    height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current
      const target = s.dragPos ?? (on ? 1 : 0)
      if (reduced) {
        s.pos = { x: target, v: 0 }
        s.press = { x: s.pressed ? 1 : 0, v: 0 }
        return false
      }
      const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08
      const a = s.dragPos !== null ? stepSpring(s.pos, target, 40, 1, dt) : stepSpring(s.pos, target, 15, 1 - knobBounce, dt)
      const b = stepSpring(s.press, s.pressed || travelling ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
      return a || b
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: (MARGIN.top + TRACK.h / 2) * unit,
        length: w,
        height: h,
        fillEnd: (MARGIN.x + TRACK.w) * unit,
        track: tokens.track,
        accent: color ?? tokens.accent,
        fillOpacity: saturate(s.pos.x),
      })
      const k = (KNOB.h * lensScale) / 120
      const o = { ...scaleOptics(sliderOptics, k), refraction, cornerRadius: 999 }
      const lens = pressedLens(s.press.x, KNOB, { w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 1, o)
      return {
        ...lens,
        x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
        y: MARGIN.top + TRACK.h / 2,
        stretchX: 1,
        stretchY: 1,
        shiftX: 0,
        frostCenter: '#ffffff',
        frostEdge: '#e9ebef',
      }
    },
  })

  const localX = (e: PointerEvent<HTMLButtonElement>) => e.clientX - e.currentTarget.getBoundingClientRect().left
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || e.button !== 0 || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    sim.current.pressed = true
    drag.current = { id: e.pointerId, startX: localX(e), startPos: on ? 1 : 0, moved: false, trail: [{ x: localX(e), t: e.timeStamp }] }
  }
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    d.trail.push({ x: localX(e), t: e.timeStamp })
    while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > FLICK.window) d.trail.shift()
    const dx = localX(e) - d.startX
    if (!d.moved && Math.abs(dx) < 3) return
    d.moved = true
    sim.current.dragPos = saturate(d.startPos + dx / (travel * unit))
  }
  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (d && e.pointerId !== d.id) return
    drag.current = null
    const s = sim.current
    s.pressed = false
    if (!d) return
    if (e.type === 'pointercancel') {
      s.dragPos = null
      return
    }
    const first = d.trail[0]
    const span = e.timeStamp - first.t
    const speed = span > 0 && span <= FLICK.window * 2 ? (localX(e) - first.x) / span : 0
    const next = !d.moved ? !on : Math.abs(speed) >= FLICK.speed ? speed > 0 : (s.dragPos ?? 0) > 0.5
    s.dragPos = null
    pointerToggled.current = true
    setOn(next)
  }

  return (
    <SwitchControl
      aria-label={ariaLabel}
      checked={on}
      onCheckedChange={(next, details) => {
        if (!pointerToggled.current) return setOn(next)
        pointerToggled.current = false
        details.cancel()
      }}
      disabled={disabled}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`relative shrink-0 cursor-pointer touch-none rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${focusRing} ${className}`}
      style={{ width: w, height: h }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          left: -MARGIN.x * unit,
          top: -MARGIN.top * unit,
          width: (TRACK.w + MARGIN.x * 2) * unit,
          height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
        }}
      />
    </SwitchControl>
  )
}

export default WideSwitch