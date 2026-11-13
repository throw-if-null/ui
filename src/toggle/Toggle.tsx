import type { ComponentProps } from 'react'
import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { Button, type ButtonProps } from '../button/Button'
import { withBaseClass } from '../class-name/withBaseClass'

export interface ToggleProps extends ComponentProps<typeof BaseToggle>, Pick<ButtonProps, 'size'> {
  /** The look when not pressed. Default: `ghost`. A pressed toggle uses the accent color. */
  variant?: 'ghost' | 'secondary'
}

/**
 * A button with an on/off state. Inside a `ToggleGroup`, give it a `value`. It exposes
 * `aria-pressed` and the `data-pressed` attribute.
 */
export function Toggle({ variant = 'ghost', size, className, ...props }: ToggleProps) {
  return (
    <BaseToggle
      className={withBaseClass('ui-toggle', className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}
