import type { ComponentProps } from 'react'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { withBaseClass } from '../class-name/withBaseClass'

type PositionerProps = ComponentProps<typeof BaseMenu.Positioner>

export type DropdownMenuProps = ComponentProps<typeof BaseMenu.Root>
export type DropdownMenuTriggerProps = ComponentProps<typeof BaseMenu.Trigger>
export type DropdownMenuItemProps = ComponentProps<typeof BaseMenu.Item>
export type DropdownMenuSeparatorProps = ComponentProps<typeof BaseMenu.Separator>
export type DropdownMenuRadioGroupProps = ComponentProps<typeof BaseMenu.RadioGroup>
export type DropdownMenuRadioItemProps = ComponentProps<typeof BaseMenu.RadioItem>

export interface DropdownMenuContentProps
  extends ComponentProps<typeof BaseMenu.Popup>,
    Pick<PositionerProps, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {}

export function DropdownMenu(props: DropdownMenuProps) {
  return <BaseMenu.Root {...props} />
}

export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <BaseMenu.Trigger {...props} />
}

/** Defaults: `side` `bottom`, `align` `start`. */
export function DropdownMenuContent({ align = 'start', alignOffset = 0, side = 'bottom', sideOffset = 6, className, ...props }: DropdownMenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner className="ui-menu-positioner" align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset}>
        <BaseMenu.Popup className={withBaseClass('ui-chrome ui-menu', className)} {...props} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

export function DropdownMenuItem({ className, ...props }: DropdownMenuItemProps) {
  return <BaseMenu.Item className={withBaseClass('ui-menu-item', className)} {...props} />
}

export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return <BaseMenu.Separator className={withBaseClass('ui-menu-separator', className)} {...props} />
}

export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  return <BaseMenu.RadioGroup {...props} />
}

/** Selecting it closes the menu, unlike Base UI's default. Pass `closeOnClick={false}` to keep the menu open. */
export function DropdownMenuRadioItem({ closeOnClick = true, className, children, ...props }: DropdownMenuRadioItemProps) {
  return (
    <BaseMenu.RadioItem closeOnClick={closeOnClick} className={withBaseClass('ui-menu-item', className)} {...props}>
      <span className="ui-menu-radio-mark" aria-hidden="true">
        <BaseMenu.RadioItemIndicator className="ui-menu-radio-dot" />
      </span>
      {children}
    </BaseMenu.RadioItem>
  )
}
