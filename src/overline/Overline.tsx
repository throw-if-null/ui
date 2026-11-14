import type { ComponentPropsWithoutRef } from 'react'
import { withBaseClass } from '../class-name/withBaseClass'

export interface OverlineProps extends ComponentPropsWithoutRef<'p'> {
  /** The element to render. Use a heading level when it titles a section. Default: `p`. */
  as?: 'p' | 'span' | 'div' | 'h2' | 'h3' | 'h4'
}

/** A small uppercase label above a section or a value, in the theme's heading font. */
export function Overline({ as: Element = 'p', className, ...props }: OverlineProps) {
  return <Element className={withBaseClass('ui-overline', className)} {...props} />
}
