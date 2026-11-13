import type { ComponentProps } from 'react'
import { Separator as BaseSeparator } from '@base-ui/react/separator'
import { withBaseClass } from '../class-name/withBaseClass'

export type SeparatorProps = ComponentProps<typeof BaseSeparator>

export function Separator({ className, ...props }: SeparatorProps) {
  return <BaseSeparator className={withBaseClass('ui-separator', className)} {...props} />
}
