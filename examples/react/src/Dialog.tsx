import { useEffect, useRef } from 'react'
import type { ComponentPropsWithoutRef } from 'react'
import { createDialog } from '@throw-if-null/ui/native'

interface Props {
  id: string
  title: string
  description: string
}

// The controller owns the dialog's open state; the browser owns Escape and the close button's
// `<form method="dialog">`. React renders the static markup and the controller's lifecycle only,
// and never touches the `open` attribute.
export function UiDialog({ id, title, description }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    const handle = createDialog(dialog)
    return () => handle.destroy()
  }, [])

  // React 19 passes the Invoker Commands attributes through to the DOM; its button types predate
  // them, so the pair rides in as a props object.
  const invoker = { commandfor: id, command: 'show-modal' } as ComponentPropsWithoutRef<'button'>

  return (
    <>
      <button type="button" className="ui-button" {...invoker}>
        Open dialog
      </button>
      <dialog
        ref={dialogRef}
        id={id}
        className="ui-chrome ui-dialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
      >
        <div className="ui-chrome-titlebar ui-dialog-header">
          <h2 className="ui-chrome-title" id={`${id}-title`}>{title}</h2>
        </div>
        <p className="ui-dialog-description" id={`${id}-description`}>{description}</p>
        <form method="dialog">
          <div className="ui-dialog-footer">
            <button className="ui-button">Cancel</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
