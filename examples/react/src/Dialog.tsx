import { useEffect, useRef } from 'react'
import type { ComponentPropsWithoutRef } from 'react'
import { createDialog } from '@throw-if-null/yesteryear'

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
      <button type="button" className="y2-button" {...invoker}>
        Open dialog
      </button>
      <dialog
        ref={dialogRef}
        id={id}
        className="y2-chrome y2-dialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
      >
        <div className="y2-chrome-titlebar y2-dialog-header">
          <h2 className="y2-chrome-title" id={`${id}-title`}>{title}</h2>
        </div>
        <p className="y2-dialog-description" id={`${id}-description`}>{description}</p>
        <form method="dialog">
          <div className="y2-dialog-footer">
            <button className="y2-button">Cancel</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
