import { Info } from 'lucide-react'
import {
  GlassPopover,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '@/components/liquid-glass/glass-popover'

export function NoteDialog() {
  return (
    <GlassPopover>
      <GlassPopoverTrigger className="game-menu-pop-trigger">
        <Info />
        说明
      </GlassPopoverTrigger>
      <GlassPopoverContent className="menu-popover-surface text-left">
        <GlassPopoverTitle>说明</GlassPopoverTitle>
        <GlassPopoverDescription>
          这里放一点简单的说明文字。点击窗口外的任意区域，玻璃就会折回「说明」按钮。
        </GlassPopoverDescription>
      </GlassPopoverContent>
    </GlassPopover>
  )
}
