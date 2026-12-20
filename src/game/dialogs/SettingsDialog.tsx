import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { GlassPopoverTitle } from '@/components/liquid-glass/glass-popover'
import { FONT_MAX, FONT_MIN, type Theme } from '../theme'
import { GlassPopoverAction } from '../actions'
import { WideSwitch } from '../components/WideSwitch'

type SettingsPanelProps = {
  theme: Theme
  fontSize: number
  onChangeTheme: (theme: Theme) => void
  onChangeFontSize: (size: number) => void
}

export function SettingsPanel({ theme, fontSize, onChangeTheme, onChangeFontSize }: SettingsPanelProps) {
  return (
    <div className="menu-popover-scroll menu-popover-scroll--settings">
      <GlassPopoverTitle className="game-fs-dialog-title !px-0">设置</GlassPopoverTitle>

      <div className="flex min-h-0 w-full flex-col gap-3">
        <div className="flex w-full items-center justify-between gap-3 pl-1 pr-4">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="game-fs-setting-label">深色模式</span>
            <span className="game-fs-setting-desc">开启黑色主题，关闭切换为白色主题</span>
          </div>
          <WideSwitch
            ariaLabel="深色模式"
            color="#0A84FF"
            knobBounce={0.46}
            checked={theme === 'dark'}
            onChange={(checked) => onChangeTheme(checked ? 'dark' : 'light')}
          />
        </div>

        <div className="h-px w-full bg-current/10" />

        <div className="flex w-full flex-col gap-2.5">
          <div className="game-font-setting w-full">
            <RangeSlider
              label="字体大小（px）"
              value={fontSize}
              onChange={onChangeFontSize}
              min={FONT_MIN}
              max={FONT_MAX}
              step={1}
              size="md"
              lensScale={0.86}
              motionSmoothing={11}
              pressBounce={0.56}
              pressSpeed={18}
              showValue
              startIcon="minus"
              endIcon="plus"
              color="#0A84FF"
            />
          </div>
          <div className="rounded-2xl border border-current/10 bg-current/[0.045] px-4 py-2.5">
            <p className="game-fs-kicker opacity-45">字号预览</p>
            <p className="game-fs-preview mt-1 font-medium">星舰日志：引擎稳定，准备进入下一星区。</p>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-3 pt-1">
        <GlassPopoverAction variant="primary">完成</GlassPopoverAction>
      </div>
    </div>
  )
}