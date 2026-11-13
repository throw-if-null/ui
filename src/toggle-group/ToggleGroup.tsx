import type { ComponentProps } from 'react'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { withBaseClass } from '../class-name/withBaseClass'

export type ToggleGroupProps = ComponentProps<typeof BaseToggleGroup>

/**
 * A row of `Toggle`s that share one value. With `multiple` unset, pressing one releases the
 * others, so at most one is pressed. `value` and `onValueChange` hold the pressed values as an array.
 */
export function ToggleGroup({ className, ...props }: ToggleGroupProps) {
  return <BaseToggleGroup className={withBaseClass('ui-toggle-group', className)} {...props} />
}
