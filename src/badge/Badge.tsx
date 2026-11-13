import type { ComponentProps } from 'react'
import { withBaseClass } from '../class-name/withBaseClass'

export type BadgeVariant = 'neutral' | 'accent'

export interface BadgeProps extends ComponentProps<'span'> {
  /** Default: `neutral`. */
  variant?: BadgeVariant
}

export function Badge({ variant = 'neutral', className, ...props }: BadgeProps) {
  return <span data-variant={variant} className={withBaseClass('ui-badge', className)} {...props} />
}
