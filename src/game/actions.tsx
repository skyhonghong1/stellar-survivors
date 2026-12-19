import type { ReactNode } from 'react'
import { DialogClose } from '@ui-sdk/react/dialog'
import { PopoverClose } from '@ui-sdk/react/popover'
import { GlassButton } from '@/components/liquid-glass'

type ActionVariant = 'primary' | 'secondary'

type GlassPopoverActionProps = {
  children: ReactNode
  variant?: ActionVariant
  className?: string
  onClick?: () => void
}

type GlassDialogActionProps = GlassPopoverActionProps & {
  type?: 'button' | 'submit'
}

function actionStyle(className: string) {
  return `game-fs-button !min-w-0 !flex-1 ${className}`.trim()
}

/** A liquid-glass action that closes its parent GlassPopover and folds back into the trigger. */
export function GlassPopoverAction({ children, variant = 'secondary', className = '', onClick }: GlassPopoverActionProps) {
  return (
    <PopoverClose
      render={
        <GlassButton
          size="lg"
          material="clear"
          tint={variant === 'primary' ? 0.42 : 0.24}
          className={actionStyle(className)}
        />
      }
      onClick={onClick}
    >
      {children}
    </PopoverClose>
  )
}

/** A liquid-glass action inside a nested GlassDialog (rename / share / import). */
export function GlassDialogAction({
  children,
  variant = 'secondary',
  className = '',
  onClick,
  type = 'button',
}: GlassDialogActionProps) {
  const buttonProps = {
    size: 'lg' as const,
    material: 'clear' as const,
    tint: variant === 'primary' ? 0.42 : 0.24,
    className: actionStyle(className),
  }

  if (type === 'submit') {
    return (
      <GlassButton type="submit" {...buttonProps}>
        {children}
      </GlassButton>
    )
  }

  return (
    <DialogClose
      render={<GlassButton {...buttonProps} />}
      onClick={onClick}
    >
      {children}
    </DialogClose>
  )
}