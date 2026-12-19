import { ArrowLeft, Orbit } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import type { SaveSlot } from '../storage'

type BattlePlaceholderProps = {
  save: SaveSlot
  onBack: () => void
}

export function BattlePlaceholder({ save, onBack }: BattlePlaceholderProps) {
  return (
    <div className="game-screen">
      <header className="game-topbar">
        <GlassButton size="md" icon={<ArrowLeft />} iconPosition="start" onClick={onBack}>
          <span className="game-fs-ui">返回主菜单</span>
        </GlassButton>
        <div className="text-right">
          <p className="game-fs-row-meta opacity-50">当前存档</p>
          <p className="game-fs-ui max-w-[42vw] truncate font-semibold">{save.name}</p>
        </div>
      </header>

      <main className="game-menu">
        <div className="flex max-w-[38rem] flex-col items-center text-center">
          <span className="mb-5 grid size-14 place-items-center rounded-full border border-current/15 bg-current/[0.045]">
            <Orbit className="size-6" strokeWidth={1.7} />
          </span>
          <p className="game-fs-eyebrow opacity-50">Battle Framework</p>
          <h1 className="game-fs-stage-title mt-3">战斗界面框架已就绪</h1>
          <p className="game-fs-lead game-menu-intro !mt-5">
            “{save.name}”已进入第 {save.wave} 波准备阶段。下一批确认后，会在这里接入血量、经验、倒计时、战斗地图与两侧图标。
          </p>
        </div>
      </main>
    </div>
  )
}