import type { ComponentProps } from 'react'
import { Input as BaseInput } from '@base-ui/react/input'
import { withBaseClass } from '../class-name/withBaseClass'

/** `ref` reaches the native `<input>` element. */
export type InputProps = ComponentProps<typeof BaseInput>

export function Input({ className, ...props }: InputProps) {
  return <BaseInput className={withBaseClass('ui-input', className)} {...props} />
}
