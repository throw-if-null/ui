import type { ComponentProps } from 'react'
import { Toast as BaseToast } from '@base-ui/react/toast'
import { Button } from '../button/Button'
import { CloseGlyph } from '../window-chrome/CloseGlyph'

export type ToastManager = ReturnType<typeof BaseToast.createToastManager>
export type ToastProviderProps = ComponentProps<typeof BaseToast.Provider>

/** Creates a toast manager. Pass it to `ToastProvider`, then call its `add` from anywhere, including outside React. */
export const createToastManager = BaseToast.createToastManager

/**
 * Shows its manager's toasts in the bottom-right corner, newest nearest the corner. A toast is a
 * small window: its `title` in the title bar with a close button, its `description` below.
 * `type: 'error'` colors the title bar with the danger color. Give errors `priority: 'high'`, so
 * screen readers announce them at once.
 */
export function ToastProvider({ children, ...props }: ToastProviderProps) {
  return (
    <BaseToast.Provider {...props}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="ui-toast-viewport">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  )
}

function ToastList() {
  const { toasts } = BaseToast.useToastManager()
  return toasts.map(toast => (
    <BaseToast.Root key={toast.id} toast={toast} className="ui-chrome ui-toast">
      <div className="ui-chrome-titlebar">
        <BaseToast.Title className="ui-chrome-title" />
        <BaseToast.Close aria-label="Close" render={<Button variant="ghost" size="icon-sm" />}>
          <CloseGlyph />
        </BaseToast.Close>
      </div>
      <BaseToast.Description className="ui-toast-description" />
    </BaseToast.Root>
  ))
}
