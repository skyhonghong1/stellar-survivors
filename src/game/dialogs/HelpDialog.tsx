import { GlassPopoverDescription, GlassPopoverTitle } from '@/components/liquid-glass/glass-popover'
import { GlassPopoverAction } from '../actions'

const POINTS = [
  '已有存档：点击存档行即可继续。空存档或“开始新的游戏”会创建一份新存档。',
  '调整顺序：只有长按存档行最右侧的拖动手柄，才能上下拖动排序；长按其他位置不会触发。',
  '分享与导入：分享会生成一条存档链接；在“导入存档”里粘贴链接、填写名称并保存即可。',
  '外观与文字：设置里只能通过右侧开关点击或按住滑动切换黑色 / 白色主题；字体大小用液态玻璃滑块点击或按住拖动，数值会跟随变化。',
]

export function HelpPanel() {
  return (
    <div className="menu-popover-scroll">
      <GlassPopoverTitle className="game-fs-dialog-title !px-0">操作说明</GlassPopoverTitle>
      <GlassPopoverDescription className="game-fs-dialog-desc !px-0">
        当前版本已开放主菜单、存档管理与设置，战斗和商店界面将在后续分批加入。
      </GlassPopoverDescription>
      <div className="min-h-0">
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
      <div className="flex justify-center gap-3 pt-1">
        <GlassPopoverAction variant="primary">知道了</GlassPopoverAction>
      </div>
    </div>
  )
}