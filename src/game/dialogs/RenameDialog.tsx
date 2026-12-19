import { useState, type FormEvent } from 'react'
import { Field, FieldLabel } from '@ui-sdk/react/field'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassDialog, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassDialogAction } from '../actions'
import { MAX_NAME_LENGTH, normalizeSaveName, type SaveSlot } from '../storage'
import { useWindowScroll } from '../windowScroll'

type RenameDialogProps = {
  slot: SaveSlot
  onClose: () => void
  onSave: (name: string) => void
}

export function RenameDialog({ slot, onClose, onSave }: RenameDialogProps) {
  const [name, setName] = useState(slot.name)
  const scrollRef = useWindowScroll<HTMLDivElement>()

  const submit = () => {
    onSave(normalizeSaveName(name, slot.name))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit()
  }

  return (
    <GlassDialog open onOpenChange={(next) => !next && onClose()}>
      <GlassDialogContent
        {...({ 'data-glass-skip': undefined } as Record<string, unknown>)}
        className="game-dialog-panel"
      >
        <div ref={scrollRef} className="game-dialog-scroll">
          <GlassDialogTitle className="game-fs-dialog-title">重命名存档</GlassDialogTitle>
          <GlassDialogDescription className="game-fs-dialog-desc">
            新名称会立即显示在存档列表中，并随分享链接一起导出。
          </GlassDialogDescription>
          <form
            method="dialog"
            noValidate
            className="flex flex-col gap-3"
            onSubmit={handleSubmit}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                event.preventDefault()
                submit()
              }
            }}
          >
            <Field name="saveName">
              <FieldLabel className="mb-2 block px-1 text-[13px] font-medium opacity-65">存档名称</FieldLabel>
              <GlassInput
                size="lg"
                value={name}
                onValueChange={(next) => setName(String(next))}
                required
                maxLength={MAX_NAME_LENGTH}
                autoComplete="off"
                placeholder="给存档起个名字"
                clearLabel="清空名称"
                className="!w-full"
              />
            </Field>
            <GlassDialogFooter>
              <GlassDialogAction>取消</GlassDialogAction>
              <GlassDialogAction type="submit" variant="primary">
                保存名称
              </GlassDialogAction>
            </GlassDialogFooter>
          </form>
        </div>
      </GlassDialogContent>
    </GlassDialog>
  )
}