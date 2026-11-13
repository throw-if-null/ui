import type { ComponentProps } from 'react'
import { Button as BaseButton } from '@base-ui/react/button'
import { withBaseClass } from '../class-name/withBaseClass'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'icon' | 'icon-sm'

export interface ButtonProps extends ComponentProps<typeof BaseButton> {
  /** Visual emphasis. Default: `secondary`. */
  variant?: ButtonVariant
  /** Default: `md`. `icon` and `icon-sm` are square, for a button that holds only an icon; give it an `aria-label`. */
  size?: ButtonSize
}

export function Button({ variant = 'secondary', size = 'md', className, ...props }: ButtonProps) {
  return (
    <BaseButton
      data-variant={variant}
      data-size={size}
      className={withBaseClass('ui-button', className)}
      {...props}
    />
  )
}
