import type { ComponentProps } from 'react'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { withBaseClass } from '../class-name/withBaseClass'

export type ToolbarProps = ComponentProps<typeof BaseToolbar.Root>
export type ToolbarButtonProps = ComponentProps<typeof BaseToolbar.Button>

/**
 * A framed row of controls, for example tools that float over a map. Arrow keys move focus between
 * its buttons. Give it an `aria-label`. `orientation="vertical"` stacks the controls.
 */
export function Toolbar({ className, ...props }: ToolbarProps) {
  return <BaseToolbar.Root className={withBaseClass('ui-chrome ui-toolbar', className)} {...props} />
}

/** A control in a `Toolbar`. Pass the control as `render`, for example `<Toggle />` or `<Button />`. */
export function ToolbarButton(props: ToolbarButtonProps) {
  return <BaseToolbar.Button {...props} />
}
