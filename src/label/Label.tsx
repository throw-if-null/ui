import type { ComponentProps } from 'react'
import { withBaseClass } from '../class-name/withBaseClass'

export type LabelProps = ComponentProps<'label'>

export function Label({ className, ...props }: LabelProps) {
  return <label className={withBaseClass('ui-label', className)} {...props} />
}
