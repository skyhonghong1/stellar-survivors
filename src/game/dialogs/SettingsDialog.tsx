import { useEffect, useRef } from 'react'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { GlassPopoverDescription, GlassPopoverTitle } from '@/components/liquid-glass/glass-popover'
import { FONT_MAX, FONT_MIN, type Theme } from '../theme'
import { GlassPopoverAction } from '../actions'

type SettingsPanelProps = {
  theme: Theme
  fontSize: number
  onChangeTheme: (theme: Theme) => void
  onChangeFontSize: (size: number) => void
}

export function SettingsPanel({ theme, fontSize, onChangeTheme, onChangeFontSize }: SettingsPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // The switch and slider canvases extend past their controls. Keep them from scrolling the
  // settings content sideways (or shifting it after the theme flip) inside the scroll box.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollLeft = 0
    el.scrollTop = 0
  }, [theme])

  return (
    <>
      <GlassPopoverTitle className="game-fs-dialog-title !px-0">设置</GlassPopoverTitle>
      <GlassPopoverDescription className="game-fs-dialog-desc !px-0">
        外观与文字会即时生效，并保存在这台设备上。
      </GlassPopoverDescription>

      <div
        ref={scrollRef}
        className="game-scroll flex min-h-0 max-h-[min(52dvh,26rem)] flex-col gap-5 overflow-y-auto pr-1"
        onScroll={(event) => {
          if (event.currentTarget.scrollLeft !== 0) event.currentTarget.scrollLeft = 0
        }}
      >
        <section className="flex flex-col gap-3">
          <p className="game-fs-kicker opacity-45">外观</p>
          <Switch
            label="深色模式"
            description="开启黑色主题，关闭切换为白色主题"
            labelSide="left"
            size="lg"
            color="#0A84FF"
            checked={theme === 'dark'}
            onChange={(checked) => onChangeTheme(checked ? 'dark' : 'light')}
          />
        </section>

        <div className="h-px w-full bg-current/10" />

        <section className="flex w-full flex-col gap-3">
          <p className="game-fs-kicker opacity-45">文字</p>
          <RangeSlider
            label="字体大小（px）"
            value={fontSize}
            onChange={onChangeFontSize}
            min={FONT_MIN}
            max={FONT_MAX}
            step={1}
            size="lg"
            showValue
            startIcon="minus"
            endIcon="plus"
            color="#0A84FF"
          />
          <div className="rounded-2xl border border-current/10 bg-current/[0.045] px-4 py-3">
            <p className="game-fs-kicker opacity-45">字号预览</p>
            <p className="game-fs-preview mt-1.5 font-medium">星舰日志：引擎稳定，准备进入下一星区。</p>
          </div>
        </section>
      </div>

      <div className="flex gap-2.5 pt-1">
        <GlassPopoverAction variant="primary">完成</GlassPopoverAction>
      </div>
    </>
  )
}