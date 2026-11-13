import type { ComponentProps } from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Button } from '../button/Button'
import { withBaseClass } from '../class-name/withBaseClass'
import { CloseGlyph } from '../window-chrome/CloseGlyph'

export type SheetSide = 'left' | 'right'
export type SheetProps = ComponentProps<typeof BaseDialog.Root>
export type SheetTriggerProps = ComponentProps<typeof BaseDialog.Trigger>
export type SheetCloseProps = ComponentProps<typeof BaseDialog.Close>
export type SheetTitleProps = ComponentProps<typeof BaseDialog.Title>
export type SheetDescriptionProps = ComponentProps<typeof BaseDialog.Description>
export type SheetHeaderProps = ComponentProps<'div'>
export type SheetFooterProps = ComponentProps<'div'>

export interface SheetContentProps extends ComponentProps<typeof BaseDialog.Popup> {
  /** The screen edge the panel slides in from. Default: `right`. */
  side?: SheetSide
  /** Default: `true`. Shows a close button in the title bar. */
  showCloseButton?: boolean
  /** Accessible name of the close button. Default: `Close`. */
  closeLabel?: string
}

export function Sheet(props: SheetProps) {
  return <BaseDialog.Root {...props} />
}

export function SheetTrigger(props: SheetTriggerProps) {
  return <BaseDialog.Trigger {...props} />
}

export function SheetClose(props: SheetCloseProps) {
  return <BaseDialog.Close {...props} />
}

/** A modal panel along one screen edge, full height. Put a `SheetHeader` first: it is the title bar. */
export function SheetContent({ side = 'right', showCloseButton = true, closeLabel = 'Close', className, children, ...props }: SheetContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="ui-chrome-backdrop" />
      <BaseDialog.Popup data-side={side} className={withBaseClass('ui-chrome ui-sheet', className)} {...props}>
        {children}
        {showCloseButton && (
          <BaseDialog.Close className="ui-sheet-close" aria-label={closeLabel} render={<Button variant="ghost" size="icon-sm" />}>
            <CloseGlyph />
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  )
}

/** The title bar. It holds the `SheetTitle` and may hold actions. */
export function SheetHeader({ className, ...props }: SheetHeaderProps) {
  return <div className={withBaseClass('ui-chrome-titlebar ui-sheet-header', className)} {...props} />
}

export function SheetTitle({ className, ...props }: SheetTitleProps) {
  return <BaseDialog.Title className={withBaseClass('ui-chrome-title', className)} {...props} />
}

export function SheetDescription({ className, ...props }: SheetDescriptionProps) {
  return <BaseDialog.Description className={withBaseClass('ui-sheet-description', className)} {...props} />
}

export function SheetFooter({ className, ...props }: SheetFooterProps) {
  return <div className={withBaseClass('ui-sheet-footer', className)} {...props} />
}
