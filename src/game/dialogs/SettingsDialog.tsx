import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { GlassPopoverDescription, GlassPopoverTitle } from '@/components/liquid-glass/glass-popover'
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
    <>
      <GlassPopoverTitle className="game-fs-dialog-title !px-0">设置</GlassPopoverTitle>
      <GlassPopoverDescription className="game-fs-dialog-desc !px-0">
        外观与文字会即时生效，并保存在这台设备上。
      </GlassPopoverDescription>

      <div className="flex min-h-0 w-full flex-col gap-5">
        <section className="flex w-full flex-col gap-2.5">
          <p className="game-fs-kicker opacity-45">外观</p>
          <div className="flex w-full items-center justify-between gap-3 pl-1 pr-4">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="game-fs-setting-label">深色模式</span>
              <span className="game-fs-setting-desc">开启黑色主题，关闭切换为白色主题</span>
            </div>
            <WideSwitch
              ariaLabel="深色模式"
              color="#0A84FF"
              checked={theme === 'dark'}
              onChange={(checked) => onChangeTheme(checked ? 'dark' : 'light')}
            />
          </div>
        </section>

        <div className="h-px w-full bg-current/10" />

        <section className="flex w-full flex-col gap-3">
          <p className="game-fs-kicker opacity-45">文字</p>
          <div className="game-font-setting w-full">
            <RangeSlider
              label="字体大小（px）"
              value={fontSize}
              onChange={onChangeFontSize}
              min={FONT_MIN}
              max={FONT_MAX}
              step={1}
              size="sm"
              lensScale={0.68}
              showValue
              startIcon="minus"
              endIcon="plus"
              color="#0A84FF"
            />
          </div>
          <div className="rounded-2xl border border-current/10 bg-current/[0.045] px-4 py-3">
            <p className="game-fs-kicker opacity-45">字号预览</p>
            <p className="game-fs-preview mt-1.5 font-medium">星舰日志：引擎稳定，准备进入下一星区。</p>
          </div>
        </section>
      </div>

      <div className="flex justify-center gap-3 pt-1">
        <GlassPopoverAction variant="primary">完成</GlassPopoverAction>
      </div>
    </>
  )
}