import { useMemo, useState, type FormEvent } from 'react'
import { Field, FieldLabel } from '@ui-sdk/react/field'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassDialog, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassDialogAction } from '../actions'
import { MAX_NAME_LENGTH, decodeShareInput, normalizeSaveName, type SharedSave } from '../storage'
import { useWindowScroll } from '../windowScroll'

type ImportDialogProps = {
  initialValue?: string
  onClose: () => void
  onImport: (shared: SharedSave, name: string) => void
}

export function ImportDialog({ initialValue = '', onClose, onImport }: ImportDialogProps) {
  const [code, setCode] = useState(initialValue)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useWindowScroll<HTMLDivElement>()
  const parsed = useMemo(() => decodeShareInput(code), [code])

  const submit = () => {
    const shared = decodeShareInput(code)
    if (!shared) {
      setError('无法识别这个存档链接或存档码，请检查是否完整后重试。')
      return
    }
    onImport(shared, normalizeSaveName(name || shared.name, '导入存档'))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit()
  }

  return (
    <GlassDialog open onOpenChange={(next) => !next && onClose()}>
      <GlassDialogContent
        {...({ 'data-glass-skip': undefined } as Record<string, unknown>)}
        className="game-dialog-panel !w-[min(33rem,calc(100%-1.5rem))]"
      >
        <div ref={scrollRef} className="game-dialog-scroll">
          <GlassDialogTitle className="game-fs-dialog-title">导入存档</GlassDialogTitle>
          <GlassDialogDescription className="game-fs-dialog-desc">
            粘贴分享链接或存档码，再确认存档名称，保存后会出现在存档列表中。
          </GlassDialogDescription>
          <form
            method="dialog"
            noValidate
            className="flex flex-col gap-4"
            onSubmit={handleSubmit}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                event.preventDefault()
                submit()
              }
            }}
          >
            <Field name="importCode">
              <FieldLabel className="mb-2 block px-1 text-[13px] font-medium opacity-65">分享链接或存档码</FieldLabel>
              <GlassInput
                size="lg"
                value={code}
                onValueChange={(next) => {
                  setCode(String(next))
                  setError(null)
                }}
                required
                autoComplete="off"
                placeholder="粘贴链接或 SVS1 存档码"
                clearLabel="清空链接"
                className="!w-full"
                inputClassName="text-[13px]"
              />
              <p className="game-fs-meta mt-2 min-h-5 px-1 opacity-60" aria-live="polite">
                {parsed ? `已识别：${parsed.name} · 第 ${parsed.wave} 波` : error ? '' : '链接可以包含完整网址，也可以只粘贴存档码。'}
              </p>
              {error && (
                <p role="alert" className="game-fs-meta -mt-1 px-1 text-[#ff453a]">
                  {error}
                </p>
              )}
            </Field>
            <Field name="importName">
              <FieldLabel className="mb-2 block px-1 text-[13px] font-medium opacity-65">存档名称</FieldLabel>
              <GlassInput
                size="lg"
                value={name}
                onValueChange={(next) => setName(String(next))}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="off"
                placeholder={parsed ? `留空则使用“${parsed.name}”` : '留空则沿用原存档名称'}
                clearLabel="清空名称"
                className="!w-full"
              />
            </Field>
            <GlassDialogFooter>
              <GlassDialogAction>取消</GlassDialogAction>
              <GlassDialogAction type="submit" variant="primary">
                导入并保存
              </GlassDialogAction>
            </GlassDialogFooter>
          </form>
        </div>
      </GlassDialogContent>
    </GlassDialog>
  )
}