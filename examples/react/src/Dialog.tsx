import { useEffect, useRef } from 'react'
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
    const handle = createDialog(dialog)
    return () => handle.destroy()
  }, [])

  return (
    <>
      <button type="button" className="ui-button" commandfor={id} command="show-modal">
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
