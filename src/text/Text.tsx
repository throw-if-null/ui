import type { ComponentPropsWithoutRef } from 'react'
import { withBaseClass } from '../class-name/withBaseClass'

export type TextSize = 'xs' | 'sm' | 'md'
export type TextTone = 'default' | 'muted'

export interface TextProps extends ComponentPropsWithoutRef<'p'> {
  /** The element to render. Default: `p`. */
  as?: 'p' | 'span' | 'div'
  /** Default: `sm`. */
  size?: TextSize
  /** `muted` is for secondary text: hints, captions, empty states. Default: `default`. */
  tone?: TextTone
}

/** Body text in the theme's body font, without margins. */
export function Text({ as: Element = 'p', size = 'sm', tone = 'default', className, ...props }: TextProps) {
  return <Element data-size={size} data-tone={tone} className={withBaseClass('ui-text', className)} {...props} />
}
