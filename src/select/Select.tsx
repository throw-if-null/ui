import type { ComponentProps } from 'react'
import { Select as BaseSelect } from '@base-ui/react/select'
import { withBaseClass } from '../class-name/withBaseClass'

type PositionerProps = ComponentProps<typeof BaseSelect.Positioner>

export type SelectProps<Value> = BaseSelect.Root.Props<Value>
export interface SelectTriggerProps extends ComponentProps<typeof BaseSelect.Trigger> {
  /** Default: `true`. `false` hides the chevron, for a trigger whose content already shows its value, such as a color swatch. */
  showIcon?: boolean
}
export type SelectValueProps = ComponentProps<typeof BaseSelect.Value>
export type SelectItemProps = ComponentProps<typeof BaseSelect.Item>
export type SelectSeparatorProps = ComponentProps<typeof BaseSelect.Separator>

export interface SelectContentProps
  extends ComponentProps<typeof BaseSelect.Popup>,
    Pick<PositionerProps, 'align' | 'alignOffset' | 'side' | 'sideOffset' | 'alignItemWithTrigger'> {}

/**
 * A single-choice select. Pass `items` (value → label) so that `SelectValue` shows the selected
 * item's label instead of its raw value.
 */
export function Select<Value>(props: SelectProps<Value>) {
  return <BaseSelect.Root {...props} />
}

/** The button that opens the list. Put a `SelectValue` inside it; the chevron is added after it. */
export function SelectTrigger({ showIcon = true, className, children, ...props }: SelectTriggerProps) {
  return (
    <BaseSelect.Trigger className={withBaseClass('ui-select-trigger', className)} {...props}>
      {children}
      {showIcon && (
        <BaseSelect.Icon className="ui-select-icon">
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6l4 4 4-4" />
          </svg>
        </BaseSelect.Icon>
      )}
    </BaseSelect.Trigger>
  )
}

export function SelectValue({ className, ...props }: SelectValueProps) {
  return <BaseSelect.Value className={withBaseClass('ui-select-value', className)} {...props} />
}

/**
 * The list. Defaults: `side` `bottom`, `align` `start`, and `alignItemWithTrigger` `false`, so the
 * list opens below the trigger like a menu instead of covering it.
 */
export function SelectContent({
  align = 'start', alignOffset = 0, side = 'bottom', sideOffset = 6, alignItemWithTrigger = false,
  className, children, ...props
}: SelectContentProps) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        className="ui-select-positioner"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        alignItemWithTrigger={alignItemWithTrigger}
      >
        <BaseSelect.Popup className={withBaseClass('ui-chrome ui-select-popup', className)} {...props}>
          <BaseSelect.List className="ui-select-list">{children}</BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  )
}

export function SelectItem({ className, children, ...props }: SelectItemProps) {
  return (
    <BaseSelect.Item className={withBaseClass('ui-select-item', className)} {...props}>
      <BaseSelect.ItemIndicator className="ui-select-indicator">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </BaseSelect.ItemIndicator>
      <BaseSelect.ItemText className="ui-select-item-text">{children}</BaseSelect.ItemText>
    </BaseSelect.Item>
  )
}

export function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return <BaseSelect.Separator className={withBaseClass('ui-select-separator', className)} {...props} />
}
