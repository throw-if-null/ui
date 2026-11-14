import { useId, type ComponentProps, type ReactNode } from 'react'
import { Button } from '../button/Button'
import { withBaseClass } from '../class-name/withBaseClass'
import { ScrollArea } from '../scroll-area/ScrollArea'
import { CloseGlyph } from '../window-chrome/CloseGlyph'

export type DockedPanelSide = 'left' | 'right'

export interface DockedPanelProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Shown in the title bar. It is also the panel's accessible name. */
  title: ReactNode
  /** When set, the title bar shows a close button, and Escape inside the panel calls this function. */
  onClose?: () => void
  /** Accessible name of the close button. Default: `Close`. */
  closeLabel?: string
  /** The edge of the parent that the panel is attached to. It slides in from that side when it mounts. Default: `left`. */
  side?: DockedPanelSide
}

/**
 * A non-modal panel attached to one edge of its parent, in the page flow. It takes its parent's
 * height, and its body scrolls. The consumer sets its width. For a modal panel, use `Sheet`.
 *
 * The panel is part of the page, not a window on top of it: its header has the page's colors, at
 * the height of a title bar, and its background is the raised surface.
 */
export function DockedPanel({
  title, onClose, closeLabel = 'Close', side = 'left', className, children, onKeyDown, ...props
}: DockedPanelProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      data-side={side}
      className={withBaseClass('ui-chrome ui-docked-panel', className)}
      onKeyDown={event => {
        onKeyDown?.(event)
        // React passes events from portaled popups, such as an open Select, through this element.
        // Escape in those popups closes the popup only.
        if (
          onClose && event.key === 'Escape' && !event.defaultPrevented
          && event.currentTarget.contains(event.target as Node)
        ) onClose()
      }}
      {...props}
    >
      <div className="ui-docked-panel-header">
        <span id={titleId} className="ui-chrome-title">{title}</span>
        {onClose && (
          <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onClick={onClose}>
            <CloseGlyph />
          </Button>
        )}
      </div>
      <ScrollArea className="ui-docked-panel-body">
        <div className="ui-docked-panel-content">{children}</div>
      </ScrollArea>
    </section>
  )
}
