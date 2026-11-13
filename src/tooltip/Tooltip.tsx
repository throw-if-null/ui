import type { ComponentProps, ReactElement } from 'react'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { withBaseClass } from '../class-name/withBaseClass'

type PositionerProps = ComponentProps<typeof BaseTooltip.Positioner>

export type TooltipProviderProps = ComponentProps<typeof BaseTooltip.Provider>
export type TooltipProps = ComponentProps<typeof BaseTooltip.Root>

export interface TooltipTriggerProps extends Omit<ComponentProps<typeof BaseTooltip.Trigger>, 'render'> {
  /**
   * The element that shows the tooltip, for example `<Button aria-label="…" />`. It is required so
   * that the trigger never renders its own `<button>` around another button.
   */
  render: ReactElement
}

export interface TooltipContentProps
  extends ComponentProps<typeof BaseTooltip.Popup>,
    Pick<PositionerProps, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {}

/** Shares one open delay between the tooltips inside it. */
export function TooltipProvider(props: TooltipProviderProps) {
  return <BaseTooltip.Provider {...props} />
}

export function Tooltip(props: TooltipProps) {
  return <BaseTooltip.Root {...props} />
}

export function TooltipTrigger(props: TooltipTriggerProps) {
  return <BaseTooltip.Trigger {...props} />
}

/** Defaults: `side` `top`, `align` `center`. */
export function TooltipContent({ align = 'center', alignOffset = 0, side = 'top', sideOffset = 6, className, ...props }: TooltipContentProps) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner className="ui-tooltip-positioner" align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset}>
        <BaseTooltip.Popup className={withBaseClass('ui-tooltip', className)} {...props} />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}
