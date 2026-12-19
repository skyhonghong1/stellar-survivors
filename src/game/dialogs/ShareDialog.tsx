import { Field, FieldLabel } from '@ui-sdk/react/field'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassDialog, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassDialogAction } from '../actions'
import { useWindowScroll } from '../windowScroll'

type ShareDialogProps = {
  link: string
  onCopy: () => Promise<void>
  onClose: () => void
}

export function ShareDialog({ link, onCopy, onClose }: ShareDialogProps) {
  const scrollRef = useWindowScroll<HTMLDivElement>()

  return (
    <GlassDialog open onOpenChange={(next) => !next && onClose()}>
      <GlassDialogContent
        {...({ 'data-glass-skip': undefined } as Record<string, unknown>)}
        className="game-dialog-panel !w-[min(32rem,calc(100%-1.5rem))]"
      >
        <div ref={scrollRef} className="game-dialog-scroll">
          <GlassDialogTitle className="game-fs-dialog-title">分享存档</GlassDialogTitle>
          <GlassDialogDescription className="game-fs-dialog-desc">
            复制链接发给对方。对方打开后会直接看到导入界面，并可修改存档名称后保存。
          </GlassDialogDescription>
          <Field name="shareLink">
            <FieldLabel className="mb-2 block px-1 text-[13px] font-medium opacity-65">存档链接</FieldLabel>
            <GlassInput
              size="lg"
              value={link}
              readOnly
              clearable={false}
              className="!w-full"
              inputClassName="text-[12px] font-medium"
              onFocus={(event) => event.currentTarget.select()}
            />
          </Field>
          <GlassDialogFooter>
            <GlassDialogAction>取消</GlassDialogAction>
            <GlassDialogAction variant="primary" onClick={() => void onCopy()}>
              复制链接
            </GlassDialogAction>
          </GlassDialogFooter>
        </div>
      </GlassDialogContent>
    </GlassDialog>
  )
}