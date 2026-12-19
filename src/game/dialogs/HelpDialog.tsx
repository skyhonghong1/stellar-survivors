import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'

const POINTS = [
  '已有存档：点击存档行即可继续。空存档或“开始新的游戏”会创建一份新存档。',
  '调整顺序：只有长按存档行最右侧的拖动手柄，才能上下拖动排序；长按其他位置不会触发。',
  '分享与导入：分享会生成一条存档链接；在“导入存档”里粘贴链接、填写名称并保存即可。',
  '外观与文字：设置里可切换黑色 / 白色主题；字体大小用液态玻璃滑块点击或长按拖动，数值会跟随变化。',
]

export function HelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <GlassDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <GlassDialogContent className="!w-[min(36rem,calc(100%-1.5rem))]">
        <GlassDialogTitle className="game-fs-dialog-title">操作说明</GlassDialogTitle>
        <GlassDialogDescription className="game-fs-dialog-desc">
          当前版本已开放主菜单、存档管理与设置，战斗和商店界面将在后续分批加入。
        </GlassDialogDescription>
        <div className="game-scroll min-h-0 max-h-[min(48dvh,24rem)] overflow-y-auto pr-1">
          <ol className="flex flex-col gap-3">
            {POINTS.map((point, index) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-current/10 text-[12px] font-semibold opacity-70">
                  {index + 1}
                </span>
                <span className="game-fs-help opacity-80">{point}</span>
              </li>
            ))}
          </ol>
        </div>
        <GlassDialogFooter>
          <GlassDialogClose variant="solid">知道了</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}