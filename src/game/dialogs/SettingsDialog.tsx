import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { FONT_MAX, FONT_MIN, type Theme } from '../theme'

type SettingsDialogProps = {
  open: boolean
  theme: Theme
  fontSize: number
  onChangeTheme: (theme: Theme) => void
  onChangeFontSize: (size: number) => void
  onClose: () => void
}

export function SettingsDialog({ open, theme, fontSize, onChangeTheme, onChangeFontSize, onClose }: SettingsDialogProps) {
  return (
    <GlassDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <GlassDialogContent className="!w-[min(30rem,calc(100%-1.5rem))]">
        <GlassDialogTitle className="game-fs-dialog-title">设置</GlassDialogTitle>
        <GlassDialogDescription className="game-fs-dialog-desc">
          外观与文字会即时生效，并保存在这台设备上。
        </GlassDialogDescription>

        <div className="game-scroll flex min-h-0 flex-col gap-5 overflow-y-auto pr-1">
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

        <GlassDialogFooter>
          <GlassDialogClose variant="solid">完成</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}