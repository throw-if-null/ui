import type { ComponentProps } from 'react'
import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog'
import { Button, type ButtonProps } from '../button/Button'
import { withBaseClass } from '../class-name/withBaseClass'

export type AlertDialogProps = ComponentProps<typeof BaseAlertDialog.Root>
export type AlertDialogTriggerProps = ComponentProps<typeof BaseAlertDialog.Trigger>
export type AlertDialogContentProps = ComponentProps<typeof BaseAlertDialog.Popup>
export type AlertDialogTitleProps = ComponentProps<typeof BaseAlertDialog.Title>
export type AlertDialogDescriptionProps = ComponentProps<typeof BaseAlertDialog.Description>
export type AlertDialogHeaderProps = ComponentProps<'div'>
export type AlertDialogFooterProps = ComponentProps<'div'>
export type AlertDialogButtonProps = ComponentProps<typeof BaseAlertDialog.Close> & Pick<ButtonProps, 'variant' | 'size'>

export function AlertDialog(props: AlertDialogProps) {
  return <BaseAlertDialog.Root {...props} />
}

export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <BaseAlertDialog.Trigger {...props} />
}

/** The modal window. It has no close button: the user must choose an action or cancel. */
export function AlertDialogContent({ className, ...props }: AlertDialogContentProps) {
  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className="ui-chrome-backdrop" />
      <BaseAlertDialog.Popup className={withBaseClass('ui-chrome ui-alert-dialog', className)} {...props} />
    </BaseAlertDialog.Portal>
  )
}

/** The title bar. It holds the `AlertDialogTitle`. Put an `AlertDialogDescription` in the body below it. */
export function AlertDialogHeader({ className, ...props }: AlertDialogHeaderProps) {
  return <div className={withBaseClass('ui-chrome-titlebar ui-alert-dialog-header', className)} {...props} />
}

export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return <BaseAlertDialog.Title className={withBaseClass('ui-chrome-title', className)} {...props} />
}

export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
  return <BaseAlertDialog.Description className={withBaseClass('ui-alert-dialog-description', className)} {...props} />
}

export function AlertDialogFooter({ className, ...props }: AlertDialogFooterProps) {
  return <div className={withBaseClass('ui-alert-dialog-footer', className)} {...props} />
}

/** Confirms. Runs `onClick`, then closes the dialog. Default variant: `primary`. */
export function AlertDialogAction({ variant = 'primary', size, ...props }: AlertDialogButtonProps) {
  return <BaseAlertDialog.Close render={<Button variant={variant} size={size} />} {...props} />
}

/** Closes the dialog without an action. Default variant: `secondary`. */
export function AlertDialogCancel({ variant = 'secondary', size, ...props }: AlertDialogButtonProps) {
  return <BaseAlertDialog.Close render={<Button variant={variant} size={size} />} {...props} />
}
