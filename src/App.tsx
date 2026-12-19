import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { BookOpen, Play, Settings2 } from 'lucide-react'
import { GlassPopover, GlassPopoverContent, GlassPopoverTrigger } from '@/components/liquid-glass/glass-popover'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'
import { Backdrop } from './game/Backdrop'
import { copyText } from './game/clipboard'
import { HelpPanel } from './game/dialogs/HelpDialog'
import { ImportDialog } from './game/dialogs/ImportDialog'
import { RenameDialog } from './game/dialogs/RenameDialog'
import { SavePanel } from './game/dialogs/SaveDialog'
import { SettingsPanel } from './game/dialogs/SettingsDialog'
import { ShareDialog } from './game/dialogs/ShareDialog'
import { BattlePlaceholder } from './game/pages/BattlePlaceholder'
import { MainMenu } from './game/pages/MainMenu'
import {
  createEntryForSave,
  createSave,
  encodeSaveToken,
  fillEntry,
  loadEntries,
  moveEntryTo,
  padEntries,
  persistEntries,
  readImportFromLocation,
  renameSlot,
  saveFromShared,
  type SaveEntry,
  type SharedSave,
} from './game/storage'
import { applyFontSize, getTheme, loadFontSize, setTheme, subscribe, type Theme } from './game/theme'

type DialogName = 'saves' | 'rename' | 'share' | 'import' | 'settings' | 'help' | null
type MainPopoverName = 'saves' | 'settings' | 'help'
type Screen = 'menu' | 'battle'

const isMainPopover = (value: DialogName): value is MainPopoverName =>
  value === 'saves' || value === 'settings' || value === 'help'

function makeShareLink(saveId: string, entries: SaveEntry[]) {
  const slot = entries.find((entry) => entry.save?.id === saveId)?.save
  if (!slot) return ''
  const base = `${window.location.origin}${window.location.pathname}`
  return `${base}#import=${encodeURIComponent(encodeSaveToken(slot))}`
}

export default function App() {
  const theme = useSyncExternalStore(subscribe, getTheme, getTheme)
  const [fontSize, setFontSize] = useState(loadFontSize)
  const [entries, setEntries] = useState<SaveEntry[]>(loadEntries)
  const [screen, setScreen] = useState<Screen>('menu')
  const [dialog, setDialog] = useState<DialogName>(null)
  const [targetSlotId, setTargetSlotId] = useState<string | null>(null)
  const [shareLink, setShareLink] = useState('')
  const [importCode, setImportCode] = useState('')
  const [importReturn, setImportReturn] = useState<DialogName>('saves')
  const [currentSaveId, setCurrentSaveId] = useState<string | null>(null)
  const [triggerPulse, setTriggerPulse] = useState<{ name: MainPopoverName; kind: 'open' | 'close' } | null>(null)
  const [frostedDialog, setFrostedDialog] = useState<MainPopoverName | null>(null)
  const previousDialog = useRef<DialogName>(null)
  const bootImportHandled = useRef(false)
  const popoverClass = 'game-pop-panel !flex !flex-col dark:text-white'
  const popoverWidthClass = '!w-[min(68.25vw,calc(100vw-1rem))]'

  // A shared link opens the import form directly, with the code already filled in.
  useEffect(() => {
    if (bootImportHandled.current) return
    bootImportHandled.current = true
    const token = readImportFromLocation()
    if (!token) return
    setImportCode(token)
    setImportReturn(null)
    setDialog('import')
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
    } catch {}
  }, [])

  // Keep the three main popovers strictly vertical: track scrollability and lock sideways drift.
  useEffect(() => {
    if (!isMainPopover(dialog)) return
    const panel = document.querySelector<HTMLElement>('.game-pop-panel')
    const list = panel?.querySelector<HTMLElement>('[data-glass-list]')
    if (!panel || !list) return

    let raf = 0
    const sync = () => {
      if (list.scrollLeft !== 0) list.scrollLeft = 0
      panel.classList.toggle('game-pop-panel--scrollable', list.scrollHeight > list.clientHeight + 1)
    }
    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        sync()
      })
    }

    sync()
    list.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', schedule)
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(list)
    Array.from(list.children).forEach((child) => resizeObserver.observe(child))
    const mutationObserver = new MutationObserver(schedule)
    mutationObserver.observe(list, { childList: true, subtree: true, characterData: true })

    return () => {
      if (raf) cancelAnimationFrame(raf)
      list.removeEventListener('scroll', sync)
      window.removeEventListener('resize', schedule)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
      panel.classList.remove('game-pop-panel--scrollable')
    }
  }, [dialog])

  // The material morphs as real liquid glass while unfolding; once it settles,
  // the window switches to the default frosted-glass surface.
  useEffect(() => {
    if (!isMainPopover(dialog)) {
      setFrostedDialog(null)
      return
    }
    setFrostedDialog(null)
    const timer = window.setTimeout(() => setFrostedDialog(dialog), 760)
    return () => window.clearTimeout(timer)
  }, [dialog])

  // Bounce the trigger capsule itself while a popover unfolds and when it returns.
  useEffect(() => {
    const previous = previousDialog.current
    previousDialog.current = dialog
    if (previous === dialog) return
    if (isMainPopover(dialog)) setTriggerPulse({ name: dialog, kind: 'open' })
    else if (isMainPopover(previous)) setTriggerPulse({ name: previous, kind: 'close' })
  }, [dialog])

  const triggerWrapClass = (name: MainPopoverName) =>
    triggerPulse?.name === name ? `game-menu-q game-menu-q--${triggerPulse.kind}` : 'game-menu-q'

  const popoverPanelClass = (name: MainPopoverName, extra = '') =>
    `${popoverClass} ${extra} ${frostedDialog === name && dialog === name ? 'game-pop-panel--frosted' : ''} ${popoverWidthClass} !p-0 !rounded-[30px] !text-left`

  // Let child glass buttons sample this window's frosted surface instead of skipping it.
  const popoverSurfaceProps = { 'data-glass-skip': undefined } as Record<string, unknown>

  const currentSave = entries.find((entry) => entry.save?.id === currentSaveId)?.save ?? null
  const targetSlot = entries.find((entry) => entry.slotId === targetSlotId)?.save ?? null

  const updateFontSize = (value: number) => {
    setFontSize(applyFontSize(value))
  }

  const changeTheme = (next: Theme) => {
    setTheme(next)
  }

  const setPopoverOpen = (name: MainPopoverName, open: boolean) => {
    setDialog((current) => (open ? name : current === name ? null : current))
  }

  const closeRename = () => {
    setDialog((current) => (current === 'rename' ? 'saves' : current))
  }

  const closeShare = () => {
    setDialog((current) => (current === 'share' ? 'saves' : current))
  }

  const closeImport = () => {
    setDialog((current) => (current === 'import' ? importReturn : current))
  }

  const reorderEntries = (slotId: string, targetIndex: number) => {
    setEntries((previous) => {
      const next = moveEntryTo(previous, slotId, targetIndex)
      if (next === previous) return previous
      persistEntries(next)
      return next
    })
  }

  const startNewGame = (slotId?: string) => {
    const save = createSave()
    setEntries((previous) => {
      const next = padEntries(slotId ? fillEntry(previous, slotId, save) : createEntryForSave(previous, save))
      persistEntries(next)
      return next
    })
    setCurrentSaveId(save.id)
    setDialog(null)
    setScreen('battle')
  }

  const continueGame = (slotId: string) => {
    const save = entries.find((entry) => entry.slotId === slotId)?.save
    if (!save) return
    setCurrentSaveId(save.id)
    setDialog(null)
    setScreen('battle')
  }

  const openRename = (slotId: string) => {
    setTargetSlotId(slotId)
    setDialog('rename')
  }

  const saveRename = (name: string) => {
    if (!targetSlotId) return
    setEntries((previous) => {
      const next = renameSlot(previous, targetSlotId, name)
      persistEntries(next)
      return next
    })
    setDialog('saves')
    toast.success('名称已更新')
  }

  const openShare = (slotId: string) => {
    setTargetSlotId(slotId)
    setShareLink(makeShareLink(entries.find((entry) => entry.slotId === slotId)?.save?.id ?? '', entries))
    setDialog('share')
  }

  const copyShareLink = async () => {
    const ok = await copyText(shareLink)
    if (ok) toast.success('链接已复制', { description: '打开链接即可导入这份存档。' })
    else toast.error('复制失败', { description: '请长按链接手动复制。' })
  }

  const openImport = () => {
    setImportCode('')
    setImportReturn('saves')
    setDialog('import')
  }

  const finishImport = (shared: SharedSave, name: string) => {
    const save = saveFromShared({ ...shared, name })
    setEntries((previous) => {
      const next = padEntries(createEntryForSave(previous, save))
      persistEntries(next)
      return next
    })
    toast.success('存档已导入', { description: `“${save.name}”已保存到本机。` })
    setDialog('saves')
  }

  const menuActions = (
    <>
      <div className={triggerWrapClass('saves')}>
        <GlassPopover
          open={dialog === 'saves'}
          onOpenChange={(next) => setPopoverOpen('saves', next)}
          from="bottom"
        >
          <GlassPopoverTrigger className="game-menu-pop-trigger game-menu-pop-trigger--primary">
            <Play className="fill-current" />
            开始游戏
          </GlassPopoverTrigger>
          <GlassPopoverContent
            {...popoverSurfaceProps}
            className={popoverPanelClass('saves')}
          >
            <SavePanel
              entries={entries}
              onStartNew={startNewGame}
              onContinue={continueGame}
              onRename={openRename}
              onShare={openShare}
              onImport={openImport}
              onReorder={reorderEntries}
            />
          </GlassPopoverContent>
        </GlassPopover>
      </div>

      <div className={triggerWrapClass('help')}>
        <GlassPopover
          open={dialog === 'help'}
          onOpenChange={(next) => setPopoverOpen('help', next)}
          from="bottom"
        >
          <GlassPopoverTrigger className="game-menu-pop-trigger">
            <BookOpen />
            操作说明
          </GlassPopoverTrigger>
          <GlassPopoverContent
            {...popoverSurfaceProps}
            className={popoverPanelClass('help')}
          >
            <HelpPanel />
          </GlassPopoverContent>
        </GlassPopover>
      </div>

      <div className={triggerWrapClass('settings')}>
        <GlassPopover
          open={dialog === 'settings'}
          onOpenChange={(next) => setPopoverOpen('settings', next)}
          from="bottom"
        >
          <GlassPopoverTrigger className="game-menu-pop-trigger">
            <Settings2 />
            设置
          </GlassPopoverTrigger>
          <GlassPopoverContent
            {...popoverSurfaceProps}
            className={popoverPanelClass('settings', 'game-pop-panel--settings')}
          >
            <SettingsPanel
              theme={theme}
              fontSize={fontSize}
              onChangeTheme={changeTheme}
              onChangeFontSize={updateFontSize}
            />
          </GlassPopoverContent>
        </GlassPopover>
      </div>
    </>
  )

  return (
    <div className="game-root">
      <Backdrop />

      {screen === 'battle' && currentSave ? (
        <BattlePlaceholder save={currentSave} onBack={() => setScreen('menu')} />
      ) : (
        <MainMenu actions={menuActions} />
      )}

      {dialog === 'rename' && targetSlot && targetSlotId && (
        <RenameDialog slot={targetSlot} onClose={closeRename} onSave={saveRename} />
      )}

      {dialog === 'share' && <ShareDialog link={shareLink} onCopy={copyShareLink} onClose={closeShare} />}

      {dialog === 'import' && (
        <ImportDialog initialValue={importCode} onClose={closeImport} onImport={finishImport} />
      )}

      <GlassToaster
        side="top"
        align="center"
        title="通知"
        labels={{ less: '收起', clear: '清空' }}
        aria-label="通知"
      />
    </div>
  )
}