import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { BookOpen, Play, Settings2, Smartphone } from 'lucide-react'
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
import { clearPopoverSurface, settlePopoverSurface } from './game/popoverSurface'
import { attachWindowScroll } from './game/windowScroll'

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
  const previousDialog = useRef<DialogName>(null)
  const dialogRef = useRef<DialogName>(dialog)
  dialogRef.current = dialog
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

  // Every popover shares the same vertical-only scroll controller and surface controller.
  // Both attach in a layout effect, before the first paint of the opened window.
  useLayoutEffect(() => {
    document.querySelectorAll<HTMLElement>('.game-pop-panel--settled').forEach((panel) => {
      if (panel.closest(`[data-popover="${dialog}"]`)) return
      clearPopoverSurface(panel)
    })

    if (!isMainPopover(dialog)) return
    const panel = document.querySelector<HTMLElement>(`.game-menu-q[data-popover="${dialog}"] .game-pop-panel`)
    const list = panel?.querySelector<HTMLElement>('[data-glass-list]')
    if (!panel || !list) return
    const stopScroll = attachWindowScroll(list)
    const stopSettle = settlePopoverSurface(panel, list)
    return () => {
      stopScroll()
      stopSettle()
    }
  }, [dialog])

  // The trigger capsule plays its press bounce when a popover opens. Its closing bounce
  // waits for the official close animation to finish, so it lands on the returning button.
  useEffect(() => {
    const previous = previousDialog.current
    previousDialog.current = dialog
    if (previous === dialog) return
    if (isMainPopover(dialog)) setTriggerPulse({ name: dialog, kind: 'open' })
  }, [dialog])

  const handlePopoverCloseComplete = (name: MainPopoverName) => (open: boolean) => {
    if (open) return
    if (isMainPopover(dialogRef.current)) return
    setTriggerPulse({ name, kind: 'close' })
  }

  const triggerWrapClass = (name: MainPopoverName) =>
    triggerPulse?.name === name ? `game-menu-q game-menu-q--${triggerPulse.kind}` : 'game-menu-q'

  const popoverPanelClass = (extra = '') =>
    `${popoverClass} ${extra} ${popoverWidthClass} !p-0 !rounded-[30px] !text-left`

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
      <div className={triggerWrapClass('saves')} data-popover="saves">
        <GlassPopover
          open={dialog === 'saves'}
          onOpenChange={(next) => setPopoverOpen('saves', next)}
          onOpenChangeComplete={handlePopoverCloseComplete('saves')}
          from="bottom"
        >
          <GlassPopoverTrigger className="game-menu-pop-trigger game-menu-pop-trigger--primary">
            <Play className="fill-current" />
            开始游戏
          </GlassPopoverTrigger>
          <GlassPopoverContent
            {...popoverSurfaceProps}
            className={popoverPanelClass()}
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

      <div className={triggerWrapClass('help')} data-popover="help">
        <GlassPopover
          open={dialog === 'help'}
          onOpenChange={(next) => setPopoverOpen('help', next)}
          onOpenChangeComplete={handlePopoverCloseComplete('help')}
          from="bottom"
        >
          <GlassPopoverTrigger className="game-menu-pop-trigger">
            <BookOpen />
            操作说明
          </GlassPopoverTrigger>
          <GlassPopoverContent
            {...popoverSurfaceProps}
            className={popoverPanelClass()}
          >
            <HelpPanel />
          </GlassPopoverContent>
        </GlassPopover>
      </div>

      <div className={triggerWrapClass('settings')} data-popover="settings">
        <GlassPopover
          open={dialog === 'settings'}
          onOpenChange={(next) => setPopoverOpen('settings', next)}
          onOpenChangeComplete={handlePopoverCloseComplete('settings')}
          from="bottom"
        >
          <GlassPopoverTrigger className="game-menu-pop-trigger">
            <Settings2 />
            设置
          </GlassPopoverTrigger>
          <GlassPopoverContent
            {...popoverSurfaceProps}
            className={popoverPanelClass('game-pop-panel--settings')}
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

      <div className="game-rotate-lock" role="status" aria-live="polite">
        <Smartphone aria-hidden="true" />
        <p>请将手机横屏过来</p>
      </div>
    </div>
  )
}