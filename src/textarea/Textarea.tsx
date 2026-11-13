import type { ComponentProps } from 'react'
import { withBaseClass } from '../class-name/withBaseClass'

export type TextareaProps = ComponentProps<'textarea'>

export function Textarea({ className, ...props }: TextareaProps) {
  return <textarea className={withBaseClass('ui-textarea', className)} {...props} />
}
