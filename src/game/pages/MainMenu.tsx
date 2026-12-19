import type { ReactNode } from 'react'
import { Orbit } from 'lucide-react'

type MainMenuProps = {
  actions: ReactNode
}

export function MainMenu({ actions }: MainMenuProps) {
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
      </header>

      <main className="game-menu">
        <div className="game-menu-copy">
          <p className="game-fs-eyebrow opacity-55">Stellar Survivors</p>
          <h1 className="game-fs-hero">星际幸存者</h1>
          <p className="game-fs-lead game-menu-intro">在坍缩星域的潮汐之间，驾驭你的星舰，守住最后一束光。</p>
        </div>

        <nav className="game-menu-actions" aria-label="主菜单">
          {actions}
        </nav>
      </main>
    </div>
  )
}