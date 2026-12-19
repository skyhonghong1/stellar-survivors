import { useSyncExternalStore } from 'react'
import { BookOpen, Moon, Orbit, Play, Settings2, Sun } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { getTheme, setTheme, subscribe } from '../theme'

type MainMenuProps = {
  onOpenSaves: () => void
  onOpenHelp: () => void
  onOpenSettings: () => void
}

export function MainMenu({ onOpenSaves, onOpenHelp, onOpenSettings }: MainMenuProps) {
  const theme = useSyncExternalStore(subscribe, getTheme, getTheme)
  const themeLabel = theme === 'dark' ? '切换到白色主题' : '切换到黑色主题'

  return (
    <div className="game-screen">
      <header className="game-topbar">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-current/15 bg-current/[0.045]">
            <Orbit className="size-4.5" strokeWidth={1.8} />
          </span>
          <span className="game-topbar-brand game-fs-kicker font-semibold tracking-[0.22em] opacity-65">
            STELLAR SURVIVORS
          </span>
        </div>
        <GlassButton
          size="md"
          className="w-10 !px-0"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </GlassButton>
      </header>

      <main className="game-menu">
        <div className="game-menu-copy">
          <p className="game-fs-eyebrow opacity-55">Stellar Survivors</p>
          <h1 className="game-fs-hero">星际幸存者</h1>
          <p className="game-fs-lead game-menu-intro">在坍缩星域的潮汐之间，驾驭你的星舰，守住最后一束光。</p>
        </div>

        <nav className="game-menu-actions" aria-label="主菜单">
          <GlassButton
            size="lg"
            material="tinted"
            icon={<Play className="fill-current" />}
            iconPosition="start"
            className="!w-full bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
            onClick={onOpenSaves}
          >
            <span className="game-fs-button">开始游戏</span>
          </GlassButton>
          <GlassButton
            size="lg"
            icon={<BookOpen />}
            iconPosition="start"
            tint={0.24}
            className="!w-full"
            onClick={onOpenHelp}
          >
            <span className="game-fs-button">操作说明</span>
          </GlassButton>
          <GlassButton
            size="lg"
            icon={<Settings2 />}
            iconPosition="start"
            tint={0.24}
            className="!w-full"
            onClick={onOpenSettings}
          >
            <span className="game-fs-button">设置</span>
          </GlassButton>
        </nav>
      </main>
    </div>
  )
}