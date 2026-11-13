import type { ComponentProps } from 'react'
import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import { withBaseClass } from '../class-name/withBaseClass'

export type ScrollAreaProps = ComponentProps<typeof BaseScrollArea.Root>

/** Scrolls its children vertically. Give it a bounded height, for example `flex: 1` in a column. */
export function ScrollArea({ className, children, ...props }: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root className={withBaseClass('ui-scroll-area', className)} {...props}>
      <BaseScrollArea.Viewport className="ui-scroll-area-viewport">{children}</BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar orientation="vertical" className="ui-scroll-area-scrollbar">
        <BaseScrollArea.Thumb className="ui-scroll-area-thumb" />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  )
}
