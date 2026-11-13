import { useId, type ComponentProps, type ReactNode } from 'react'
import { Button } from '../button/Button'
import { withBaseClass } from '../class-name/withBaseClass'
import { CloseGlyph } from '../window-chrome/CloseGlyph'

export interface WindowProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Shown in the title bar. It is also the window's accessible name. */
  title: ReactNode
  /** When set, the title bar shows a close button that calls this function. */
  onClose?: () => void
  /** Accessible name of the close button. Default: `Close`. */
  closeLabel?: string
}

/** A panel with a title bar, placed in the page flow. For a modal window, use `Dialog`. */
export function Window({ title, onClose, closeLabel = 'Close', className, children, ...props }: WindowProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className={withBaseClass('ui-chrome ui-window', className)} {...props}>
      <div className="ui-chrome-titlebar">
        <span id={titleId} className="ui-chrome-title">{title}</span>
        {onClose && (
          <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onClick={onClose}>
            <CloseGlyph />
          </Button>
        )}
      </div>
      <div className="ui-window-body">{children}</div>
    </section>
  )
}
