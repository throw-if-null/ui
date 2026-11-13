import type { ComponentProps } from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Button } from '../button/Button'
import { withBaseClass } from '../class-name/withBaseClass'
import { CloseGlyph } from '../window-chrome/CloseGlyph'

export type DialogProps = ComponentProps<typeof BaseDialog.Root>
export type DialogTriggerProps = ComponentProps<typeof BaseDialog.Trigger>
export type DialogCloseProps = ComponentProps<typeof BaseDialog.Close>
export type DialogTitleProps = ComponentProps<typeof BaseDialog.Title>
export type DialogDescriptionProps = ComponentProps<typeof BaseDialog.Description>
export type DialogHeaderProps = ComponentProps<'div'>
export type DialogFooterProps = ComponentProps<'div'>

export interface DialogContentProps extends ComponentProps<typeof BaseDialog.Popup> {
  /** Default: `true`. Shows a close button in the title bar. */
  showCloseButton?: boolean
  /** Accessible name of the close button. Default: `Close`. */
  closeLabel?: string
}

export function Dialog(props: DialogProps) {
  return <BaseDialog.Root {...props} />
}

export function DialogTrigger(props: DialogTriggerProps) {
  return <BaseDialog.Trigger {...props} />
}

export function DialogClose(props: DialogCloseProps) {
  return <BaseDialog.Close {...props} />
}

/** The modal window. Put a `DialogHeader` first: it is the title bar. */
export function DialogContent({ showCloseButton = true, closeLabel = 'Close', className, children, ...props }: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="ui-chrome-backdrop" />
      <BaseDialog.Popup className={withBaseClass('ui-chrome ui-dialog', className)} {...props}>
        {children}
        {showCloseButton && (
          <BaseDialog.Close className="ui-dialog-close" aria-label={closeLabel} render={<Button variant="ghost" size="icon-sm" />}>
            <CloseGlyph />
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  )
}

/** The title bar. It holds the `DialogTitle`. Put a `DialogDescription` in the body below it. */
export function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return <div className={withBaseClass('ui-chrome-titlebar ui-dialog-header', className)} {...props} />
}

export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <BaseDialog.Title className={withBaseClass('ui-chrome-title', className)} {...props} />
}

export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return <BaseDialog.Description className={withBaseClass('ui-dialog-description', className)} {...props} />
}

export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return <div className={withBaseClass('ui-dialog-footer', className)} {...props} />
}
