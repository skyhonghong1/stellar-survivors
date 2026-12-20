import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { GripVertical, Orbit, Pencil, Plus, Share2 } from 'lucide-react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass'
import { GlassPopoverDescription, GlassPopoverTitle } from '@/components/liquid-glass/glass-popover'
import { formatSaveDate, type SaveEntry } from '../storage'
import { GlassPopoverAction } from '../actions'

const ROW_STEP = 56
const LONG_PRESS_MS = 380

type PendingPress = {
  pointerId: number
  slotId: string
  startY: number
  lastY: number
  startIndex: number
  timer: number
}

type ActiveDrag = {
  pointerId: number
  slotId: string
  startY: number
  startScroll: number
  startIndex: number
  lastY: number
  raf: number
}

type SavePanelProps = {
  entries: SaveEntry[]
  onStartNew: (slotId?: string) => void
  onContinue: (slotId: string) => void
  onRename: (slotId: string) => void
  onShare: (slotId: string) => void
  onImport: () => void
  onReorder: (slotId: string, targetIndex: number) => void
}

export function SavePanel({ entries, onStartNew, onContinue, onRename, onShare, onImport, onReorder }: SavePanelProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const pendingRef = useRef<PendingPress | null>(null)
  const dragRef = useRef<ActiveDrag | null>(null)
  const entriesLenRef = useRef(entries.length)
  const onReorderRef = useRef(onReorder)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  entriesLenRef.current = entries.length
  onReorderRef.current = onReorder
  // Vertical scrolling now belongs to the popover's own list container.
  const getScroller = () =>
    (scrollerRef.current?.closest('.menu-popover-scroll') as HTMLDivElement | null) ?? scrollerRef.current

  useEffect(
    () => () => {
      if (pendingRef.current) clearTimeout(pendingRef.current.timer)
      if (dragRef.current) cancelAnimationFrame(dragRef.current.raf)
    },
    [],
  )

  // The target slot is calculated from the original index plus how far the pointer moved,
  // so moving rows under the finger cannot make the order oscillate around a midpoint.
  const updateTarget = () => {
    const drag = dragRef.current
    if (!drag) return
    const scrollTop = getScroller()?.scrollTop ?? 0
    const effectiveY = drag.lastY - drag.startY + (scrollTop - drag.startScroll)
    const target = Math.max(0, Math.min(entriesLenRef.current - 1, drag.startIndex + Math.round(effectiveY / ROW_STEP)))
    onReorderRef.current(drag.slotId, target)
  }

  const runAutoScroll = () => {
    const drag = dragRef.current
    if (!drag) return
    const scroller = getScroller()
    if (scroller && entriesLenRef.current * ROW_STEP > scroller.clientHeight + 4) {
      const rect = scroller.getBoundingClientRect()
      const edge = 34
      let delta = 0
      if (drag.lastY < rect.top + edge) delta = -Math.min(10, (rect.top + edge - drag.lastY) / 3)
      else if (drag.lastY > rect.bottom - edge) delta = Math.min(10, (drag.lastY - (rect.bottom - edge)) / 3)
      if (delta !== 0) {
        const before = scroller.scrollTop
        scroller.scrollTop += delta
        if (scroller.scrollTop !== before) updateTarget()
      }
    }
    drag.raf = window.requestAnimationFrame(runAutoScroll)
  }

  const finishPress = (event: PointerEvent<HTMLButtonElement>) => {
    const pending = pendingRef.current
    if (pending && pending.pointerId === event.pointerId) {
      clearTimeout(pending.timer)
      pendingRef.current = null
    }
    const drag = dragRef.current
    if (drag && drag.pointerId === event.pointerId) {
      cancelAnimationFrame(drag.raf)
      dragRef.current = null
      setDraggingId(null)
    }
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {}
  }

  const startPress = (event: PointerEvent<HTMLButtonElement>, entry: SaveEntry) => {
    if (event.button !== 0 || (event.pointerType === 'mouse' && event.buttons !== 1)) return
    if (pendingRef.current || dragRef.current) return

    const handle = event.currentTarget
    const pointerId = event.pointerId
    const startIndex = entries.findIndex((item) => item.slotId === entry.slotId)
    if (startIndex < 0) return

    try {
      handle.setPointerCapture(pointerId)
    } catch {}

    const timer = window.setTimeout(() => {
      const pending = pendingRef.current
      if (!pending || pending.pointerId !== pointerId) return
      pendingRef.current = null
      dragRef.current = {
        pointerId,
        slotId: pending.slotId,
        startY: pending.startY,
        startScroll: getScroller()?.scrollTop ?? 0,
        startIndex: pending.startIndex,
        lastY: pending.lastY,
        raf: 0,
      }
      setDraggingId(pending.slotId)
      if (typeof navigator.vibrate === 'function') navigator.vibrate(8)
      dragRef.current.raf = window.requestAnimationFrame(runAutoScroll)
    }, LONG_PRESS_MS)

    pendingRef.current = {
      pointerId,
      slotId: entry.slotId,
      startY: event.clientY,
      lastY: event.clientY,
      startIndex,
      timer,
    }
  }

  const movePress = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (drag && drag.pointerId === event.pointerId) {
      drag.lastY = event.clientY
      updateTarget()
      return
    }
    const pending = pendingRef.current
    if (!pending || pending.pointerId !== event.pointerId) return
    pending.lastY = event.clientY
    // A finger or pointer that travels before the hold completes is not a long press.
    if (Math.abs(event.clientY - pending.startY) > 8) {
      clearTimeout(pending.timer)
      pendingRef.current = null
    }
  }

  const reorderWithKeyboard = (event: KeyboardEvent<HTMLButtonElement>, entry: SaveEntry) => {
    if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
    event.preventDefault()
    event.stopPropagation()
    const index = entries.findIndex((item) => item.slotId === entry.slotId)
    if (index === -1) return
    onReorder(entry.slotId, index + (event.key === 'ArrowUp' ? -1 : 1))
  }

  const handlePointerProps = (entry: SaveEntry) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => startPress(event, entry),
    onPointerMove: movePress,
    onPointerUp: finishPress,
    onPointerCancel: finishPress,
    onContextMenu: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => reorderWithKeyboard(event, entry),
  })

  return (
    <div className="menu-popover-scroll">
      <GlassPopoverTitle className="game-fs-dialog-title !px-0">选择存档</GlassPopoverTitle>
      <GlassPopoverDescription className="game-fs-dialog-desc !px-0">
        点击存档继续游戏。只有长按存档行最右侧的手柄，才能拖动排序。
      </GlassPopoverDescription>

      <div ref={scrollerRef} className="min-h-0" aria-label="存档列表">
        <div className="flex flex-col gap-2">
          {entries.map((entry) => {
            const slot = entry.save
            const dragging = draggingId === entry.slotId
            const groupLabel = slot ? `存档：${slot.name}` : '空存档'
            const handleLabel = slot ? `长按拖动排序：${slot.name}` : '长按拖动排序：空存档'
            return (
              <div
                key={entry.slotId}
                data-slot-row=""
                className={`rounded-full ${dragging ? 'outline-2 outline-offset-2 outline-[#0A84FF]' : ''}`}
              >
                <GlassButtonGroup aria-label={groupLabel} size="lg" material="clear" tint={0.36} className="!w-full">
                  <GlassButtonGroupItem
                    className="min-w-0 flex-1 justify-start gap-2.5 px-4 text-left"
                    onClick={() => (slot ? onContinue(entry.slotId) : onStartNew(entry.slotId))}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-current/10">
                      {slot ? <Orbit className="size-4" /> : <Plus className="size-4" />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col items-start">
                      <span className="game-fs-row-title w-full truncate font-semibold">
                        {slot ? slot.name : '空存档'}
                      </span>
                      <span className="game-fs-row-meta w-full truncate opacity-55">
                        {slot ? `第 ${slot.wave} 波 · ${formatSaveDate(slot.updatedAt)}` : '点击开始新的游戏'}
                      </span>
                    </span>
                  </GlassButtonGroupItem>

                  {slot && (
                    <>
                      <GlassButtonGroupSeparator />
                      <GlassButtonGroupItem
                        aria-label={`重命名：${slot.name}`}
                        title="重命名"
                        className="w-10 px-0"
                        onClick={() => onRename(entry.slotId)}
                      >
                        <Pencil />
                      </GlassButtonGroupItem>
                      <GlassButtonGroupItem
                        aria-label={`分享：${slot.name}`}
                        title="分享"
                        className="w-10 px-0"
                        onClick={() => onShare(entry.slotId)}
                      >
                        <Share2 />
                      </GlassButtonGroupItem>
                    </>
                  )}

                  <GlassButtonGroupSeparator />
                  <GlassButtonGroupItem
                    aria-label={handleLabel}
                    title="长按拖动排序（Alt + ↑ / ↓ 也可移动）"
                    className={`w-10 cursor-grab touch-none px-0 select-none active:cursor-grabbing ${dragging ? 'cursor-grabbing' : ''}`}
                    {...handlePointerProps(entry)}
                  >
                    <GripVertical />
                  </GlassButtonGroupItem>
                </GlassButtonGroup>
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap-reverse justify-center gap-3 pt-1">
        <GlassPopoverAction onClick={onImport}>导入存档</GlassPopoverAction>
        <GlassPopoverAction variant="primary" onClick={() => onStartNew()}>
          开始新的游戏
        </GlassPopoverAction>
      </div>
    </div>
  )
}